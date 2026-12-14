import { tv } from "tailwind-variants";

export const title = tv({
  base: "inline pl-[0.18em] text-[1.75rem] font-medium tracking-[0.18em] uppercase lg:text-4xl",
  variants: {
    hero: {
      true: "pl-[0.3em] text-[2rem] tracking-[0.3em] lg:text-[2.625rem]",
    },
  },
});

export const subtitle = tv({
  base: "w-full my-2 text-lg lg:text-xl text-default-600 block max-w-full",
});
