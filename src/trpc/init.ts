import { initTRPC, TRPCError } from "@trpc/server";
import { headers as nextHeaders } from "next/headers";
import { cache } from "react";
import { auth } from "@/lib/auth";

export const createTRPCContext = cache(async (requestHeaders?: Headers) => {
  const request = requestHeaders ?? (await nextHeaders());
  const session = await auth.api.getSession({ headers: request });

  return {
    user: session?.user ?? null,
    session: session?.session ?? null,
  };
});

type TRPCContext = Awaited<ReturnType<typeof createTRPCContext>>;

const t = initTRPC.context<TRPCContext>().create();

export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;
export const baseProcedure = t.procedure;

/** Requires a signed-in user and narrows `ctx.user` / `ctx.session` to non-null. */
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user || !ctx.session) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
      session: ctx.session,
    },
  });
});
