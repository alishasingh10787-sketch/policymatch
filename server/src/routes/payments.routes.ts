import { Router } from "express";
import { z } from "zod";

import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { HttpError } from "../middleware/error.js";
import { APPLICATION_FEE_PAISE, getStripe } from "../services/stripe.js";

export const paymentsRouter = Router();

paymentsRouter.use(requireAuth, requireRole("user", "admin"));

paymentsRouter.post("/checkout", async (req, res, next) => {
  try {
    const body = z.object({ enquiryId: z.string().min(1) }).parse(req.body);
    const enquiry = await prisma.enquiry.findUnique({
      where: { id: body.enquiryId },
      include: { policy: true },
    });

    if (!enquiry || enquiry.userId !== req.user!.userId) {
      throw new HttpError(403, "Forbidden");
    }
    if (enquiry.paymentStatus === "paid") {
      throw new HttpError(400, "Enquiry already paid");
    }

    const stripe = getStripe();
    if (!stripe) {
      const payment = await prisma.payment.upsert({
        where: { enquiryId: enquiry.id },
        create: {
          userId: req.user!.userId,
          enquiryId: enquiry.id,
          amountInPaise: APPLICATION_FEE_PAISE,
          currency: "inr",
          status: "paid",
        },
        update: { status: "paid" },
      });
      await prisma.enquiry.update({
        where: { id: enquiry.id },
        data: { paymentStatus: "paid" },
      });
      res.json({ simulated: true, paymentId: payment.id });
      return;
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${env.clientOrigin}/enquiries?paid=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.clientOrigin}/enquiries?cancelled=1`,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "inr",
            unit_amount: APPLICATION_FEE_PAISE,
            product_data: {
              name: `PolicyMatch enquiry fee — ${enquiry.policy.name}`,
            },
          },
        },
      ],
      metadata: {
        enquiryId: enquiry.id,
        userId: req.user!.userId,
      },
    });

    await prisma.payment.upsert({
      where: { enquiryId: enquiry.id },
      create: {
        userId: req.user!.userId,
        enquiryId: enquiry.id,
        amountInPaise: APPLICATION_FEE_PAISE,
        currency: "inr",
        stripeSessionId: session.id,
        status: "pending",
      },
      update: { stripeSessionId: session.id, status: "pending" },
    });

    await prisma.enquiry.update({
      where: { id: enquiry.id },
      data: { paymentStatus: "pending", stripeSessionId: session.id },
    });

    res.json({ url: session.url });
  } catch (error) {
    next(error);
  }
});

paymentsRouter.post("/confirm", async (req, res, next) => {
  try {
    const body = z.object({ sessionId: z.string().min(1) }).parse(req.body);
    const stripe = getStripe();
    if (!stripe) {
      throw new HttpError(400, "Stripe is not configured");
    }

    const session = await stripe.checkout.sessions.retrieve(body.sessionId);
    const enquiryId = session.metadata?.enquiryId;
    const ownerId = session.metadata?.userId;
    if (!enquiryId || ownerId !== req.user!.userId) {
      throw new HttpError(403, "Forbidden");
    }

    if (session.payment_status !== "paid") {
      throw new HttpError(400, "Payment not completed");
    }

    await prisma.$transaction([
      prisma.payment.updateMany({
        where: { enquiryId, userId: req.user!.userId },
        data: { status: "paid", stripeSessionId: session.id },
      }),
      prisma.enquiry.update({
        where: { id: enquiryId },
        data: { paymentStatus: "paid", stripeSessionId: session.id },
      }),
    ]);

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});
