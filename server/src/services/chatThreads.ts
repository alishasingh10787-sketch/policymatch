import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middleware/error.js";

const policySelect = {
  id: true,
  name: true,
  type: true,
  summary: true,
  benefits: true,
  eligibilityText: true,
  tags: true,
  region: true,
  premiumMin: true,
  coverageAmount: true,
  documentsRequired: true,
  agency: { select: { name: true, type: true } },
} as const;

export async function buildPolicyContextJson(policyId: string) {
  const policy = await prisma.policy.findUnique({
    where: { id: policyId },
    select: policySelect,
  });
  if (!policy) throw new HttpError(404, "Policy not found");
  return JSON.stringify(policy);
}

export async function findOrCreatePolicyThread(
  userId: string,
  policyId: string,
  opts?: { reuse?: boolean; title?: string },
) {
  const reuse = opts?.reuse !== false;
  const policy = await prisma.policy.findUnique({
    where: { id: policyId },
    select: policySelect,
  });
  if (!policy) throw new HttpError(404, "Policy not found");

  if (reuse) {
    const existing = await prisma.chatThread.findFirst({
      where: { userId, policyId },
      orderBy: { updatedAt: "desc" },
      include: {
        policy: { select: { id: true, name: true, type: true } },
      },
    });
    if (existing) return existing;
  }

  return prisma.chatThread.create({
    data: {
      userId,
      policyId,
      title: opts?.title?.trim() || policy.name,
      contextJson: JSON.stringify(policy),
    },
    include: {
      policy: { select: { id: true, name: true, type: true } },
    },
  });
}

export async function createGeneralThread(
  userId: string,
  title?: string,
) {
  return prisma.chatThread.create({
    data: {
      userId,
      title: title?.trim() || "New conversation",
    },
    include: {
      policy: { select: { id: true, name: true, type: true } },
    },
  });
}

export async function requireThreadOwned(userId: string, threadId: string) {
  const thread = await prisma.chatThread.findFirst({
    where: { id: threadId, userId },
    include: {
      policy: { select: { id: true, name: true, type: true, summary: true } },
    },
  });
  if (!thread) throw new HttpError(404, "Thread not found");
  return thread;
}

export async function touchThread(threadId: string, titleIfUntitled?: string) {
  const thread = await prisma.chatThread.findUnique({ where: { id: threadId } });
  if (!thread) return;
  const shouldRename =
    !!titleIfUntitled &&
    (thread.title === "New conversation" || thread.title.trim().length === 0);
  await prisma.chatThread.update({
    where: { id: threadId },
    data: shouldRename
      ? { title: titleIfUntitled!.slice(0, 80) }
      : { title: thread.title },
  });
}
