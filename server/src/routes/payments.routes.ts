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
      throw new HttpError(503, "Stripe is not configured. Set STRIPE_SECRET_KEY in server/.env");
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

    if (!session.url) {
      throw new HttpError(502, "Stripe did not return a Checkout URL");
    }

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

paymentsRouter.get("/ledger", requireRole("admin"), async (_req, res, next) => {
  try {
    const paid = await prisma.payment.findMany({
      where: { status: "paid" },
      include: {
        enquiry: {
          include: {
            agency: { select: { id: true, name: true } },
            policy: { select: { name: true, type: true } },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: 200,
    });

    const byAgency = new Map<
      string,
      { agencyId: string; agencyName: string; count: number; amountInPaise: number }
    >();
    for (const p of paid) {
      const agencyId = p.enquiry.agency.id;
      const row = byAgency.get(agencyId) ?? {
        agencyId,
        agencyName: p.enquiry.agency.name,
        count: 0,
        amountInPaise: 0,
      };
      row.count += 1;
      row.amountInPaise += p.amountInPaise;
      byAgency.set(agencyId, row);
    }

    res.json({
      totalPaid: paid.length,
      totalAmountInPaise: paid.reduce((sum, p) => sum + p.amountInPaise, 0),
      byAgency: [...byAgency.values()].sort((a, b) => b.count - a.count),
      recent: paid.slice(0, 25).map((p) => ({
        id: p.id,
        amountInPaise: p.amountInPaise,
        status: p.status,
        updatedAt: p.updatedAt,
        agencyName: p.enquiry.agency.name,
        policyName: p.enquiry.policy.name,
        policyType: p.enquiry.policy.type,
      })),
    });
  } catch (error) {
    next(error);
  }
});
