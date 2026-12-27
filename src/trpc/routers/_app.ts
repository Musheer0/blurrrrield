import { z } from "zod";
import { baseProcedure, createTRPCRouter, protectedProcedure } from "../init";
import { faceRouter } from "./face";

export const appRouter = createTRPCRouter({
  hello: baseProcedure
    .input(z.object({ text: z.string().max(100) }))
    .query(({ input }) => ({ greeting: `hello ${input.text}` })),
  me: protectedProcedure.query(({ ctx }) => ({
    id: ctx.user.id,
    name: ctx.user.name,
    email: ctx.user.email,
    image: ctx.user.image,
  })),
  face: faceRouter,
});

export type AppRouter = typeof appRouter;
