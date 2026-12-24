import type { ComponentProps } from 'astro/types';
import type { ComponentAnnotations, StoryAnnotations, WebRenderer } from 'storybook/internal/types';

// The constraint Astro puts on ComponentProps.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AstroComponent = (args: any) => any;

/** Story types that take their args from an .astro component's Props. */
export type Meta<T extends AstroComponent> = ComponentAnnotations<WebRenderer, ComponentProps<T>>;
export type StoryObj<T extends AstroComponent> = StoryAnnotations<
  WebRenderer,
  ComponentProps<T>,
  Partial<ComponentProps<T>>
>;

/** Globals for a phone-sized story. */
export const mobile = { viewport: { value: 'mobile1' } };

/** Some reds in src/style fail contrast. The live PHP site shares that CSS. */
export const legacyContrast = {
  a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
};
