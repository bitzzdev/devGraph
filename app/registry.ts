/**
 * Modular registry for styles, categories, and animations.
 *
 * Future additions only need to call `registerStyle`, `registerAnimation` or
 * `registerCategory`; the configuration UI derives its tree selectors from
 * these registries automatically.
 */

export type StyleId = string;
export type AnimationId = string;
export type CategoryId = string;

export interface StyleDef {
  id: StyleId;
  label: string;
  /** Top-level category id (e.g. "General", "Anime/Demon Slayer"). */
  category: CategoryId;
  /** Default animation used in Style-specific mode. */
  defaultAnimation: AnimationId;
  /** Whether the style uses elemental artwork (inked). */
  elemental?: boolean;
}

export interface AnimationDef {
  id: AnimationId;
  label: string;
  /** CSS `data-effect` value applied to the chart container. */
  effect: string;
}

export interface CategoryDef {
  id: CategoryId;
  label: string;
  parent?: CategoryId;
}

interface Registry {
  styles: Map<StyleId, StyleDef>;
  animations: Map<AnimationId, AnimationDef>;
  categories: Map<CategoryId, CategoryDef>;
}

const registry: Registry = {
  styles: new Map(),
  animations: new Map(),
  categories: new Map(),
};

/** Register a style. Duplicate ids overwrite the previous definition. */
export function registerStyle(def: StyleDef): void {
  registry.styles.set(def.id, def);
  if (!registry.categories.has(def.category)) {
    registerCategory({ id: def.category, label: def.category });
  }
}

/** Register an animation. */
export function registerAnimation(def: AnimationDef): void {
  registry.animations.set(def.id, def);
}

/** Register a category. */
export function registerCategory(def: CategoryDef): void {
  registry.categories.set(def.id, def);
}

export function getStyle(id: StyleId): StyleDef | undefined {
  return registry.styles.get(id);
}

export function getAnimation(id: AnimationId): AnimationDef | undefined {
  return registry.animations.get(id);
}

export function getCategory(id: CategoryId): CategoryDef | undefined {
  return registry.categories.get(id);
}

export function allStyles(): StyleDef[] {
  return Array.from(registry.styles.values()).sort((a, b) =>
    a.label.localeCompare(b.label),
  );
}

export function allAnimations(): AnimationDef[] {
  return Array.from(registry.animations.values()).sort((a, b) =>
    a.label.localeCompare(b.label),
  );
}

export function allCategories(): CategoryDef[] {
  return Array.from(registry.categories.values());
}

/** Top-level category ids (roots, no parent). */
export function rootCategories(): CategoryDef[] {
  return allCategories().filter((c) => !c.parent);
}

/** Children categories of a parent. */
export function childCategories(parentId: CategoryId): CategoryDef[] {
  return allCategories().filter((c) => c.parent === parentId);
}

/** Styles belonging to a category id. */
export function stylesInCategory(
  categoryId: CategoryId,
  allowed?: readonly StyleId[],
): StyleDef[] {
  return allStyles().filter(
    (s) => s.category === categoryId && (!allowed || allowed.includes(s.id)),
  );
}

/** Build a selectable tree of categories > styles, alphabetical within groups. */
export function buildStyleTree(
  allowed?: readonly StyleId[],
): { value: string; label: string; children?: readonly { value: string; label: string }[] }[] {
  const roots = rootCategories();
  return roots.map((cat) => {
    const kids = stylesInCategory(cat.id, allowed);
    return {
      value: cat.id,
      label: cat.label,
      children: kids.map((s) => ({
        value: s.id,
        label: s.label,
      })),
    };
  });
}

/** Build a flat/selectable tree of animations. */
export function buildAnimationTree(): {
  value: string;
  label: string;
}[] {
  return allAnimations().map((a) => ({ value: a.id, label: a.label }));
}

/** Resolve the default animation id for a style. */
export function defaultAnimationForStyle(
  styleId: StyleId,
): AnimationId {
  return getStyle(styleId)?.defaultAnimation ?? "none";
}

/** Resolve the effect string for an animation id. */
export function effectForAnimation(animationId: AnimationId): string {
  return getAnimation(animationId)?.effect ?? "none";
}

/** Default animation mode values. */
export type AnimationMode = "StyleSpecific" | "Single" | "Off";

export const DEFAULT_ANIMATION_MODES: readonly AnimationMode[] = [
  "StyleSpecific",
  "Single",
  "Off",
];

/* ------------------------------------------------------------------ */
/* Default registrations                                              */
/* ------------------------------------------------------------------ */

/* Categories */
registerCategory({ id: "General", label: "General" });
registerCategory({ id: "Anime", label: "Anime" });
registerCategory({ id: "Anime/Demon Slayer", label: "Demon Slayer", parent: "Anime" });
registerCategory({ id: "Anime/Original Anime", label: "Original Anime", parent: "Anime" });

/* Animations (decoupled from visual rendering; any can apply to any style) */
registerAnimation({ id: "none", label: "None", effect: "none" });
registerAnimation({ id: "serpent-eat", label: "Serpent · Eat", effect: "Serpent" });
registerAnimation({ id: "sun-implode", label: "Sun · Implode", effect: "Sun" });
registerAnimation({ id: "fire-burn", label: "Fire · Burn", effect: "Fire" });
registerAnimation({ id: "water-sink", label: "Water · Sink", effect: "Water" });
registerAnimation({ id: "mist-drift", label: "Mist · Drift", effect: "Mist" });
registerAnimation({ id: "flower-open", label: "Flower · Open", effect: "Flower" });
registerAnimation({ id: "moon-eclipse", label: "Moon · Eclipse", effect: "Moon" });
registerAnimation({ id: "thunder-split", label: "Thunder · Split", effect: "Thunder" });
registerAnimation({ id: "insect-flutter", label: "Insect · Flutter", effect: "Insect" });
registerAnimation({ id: "stone-crush", label: "Stone · Crush", effect: "Stone" });
registerAnimation({ id: "sound-stretch", label: "Sound · Stretch", effect: "Sound" });
registerAnimation({ id: "kitsune-mirror", label: "Kitsune · Mirror", effect: "Kitsune" });
registerAnimation({ id: "koi-arc", label: "Koi · Arc", effect: "Koi" });
registerAnimation({ id: "spirit-float", label: "Spirit · Float", effect: "Spirit" });
registerAnimation({ id: "sigil-spin", label: "Sigil · Spin", effect: "Sigil" });

/* Styles — General */
registerStyle({ id: "Area", label: "Area", category: "General", defaultAnimation: "none", elemental: false });
registerStyle({ id: "Line", label: "Line", category: "General", defaultAnimation: "none", elemental: false });
registerStyle({ id: "Bars", label: "Bars", category: "General", defaultAnimation: "none", elemental: false });
registerStyle({ id: "Candles", label: "Candles", category: "General", defaultAnimation: "none", elemental: false });
registerStyle({ id: "Pie", label: "Pie", category: "General", defaultAnimation: "none", elemental: false });
registerStyle({ id: "Calendar", label: "Calendar", category: "General", defaultAnimation: "none", elemental: false });
registerStyle({ id: "Dots", label: "Dots", category: "General", defaultAnimation: "none", elemental: false });
registerStyle({ id: "Wave", label: "Wave", category: "General", defaultAnimation: "none", elemental: false });

/* Styles — Anime / Demon Slayer */
registerStyle({ id: "Fire", label: "Fire", category: "Anime/Demon Slayer", defaultAnimation: "fire-burn", elemental: true });
registerStyle({ id: "Water", label: "Water", category: "Anime/Demon Slayer", defaultAnimation: "water-sink", elemental: true });
registerStyle({ id: "Mist", label: "Mist", category: "Anime/Demon Slayer", defaultAnimation: "mist-drift", elemental: true });
registerStyle({ id: "Flower", label: "Flower", category: "Anime/Demon Slayer", defaultAnimation: "flower-open", elemental: true });
registerStyle({ id: "Moon", label: "Moon", category: "Anime/Demon Slayer", defaultAnimation: "moon-eclipse", elemental: true });
registerStyle({ id: "Thunder", label: "Thunder", category: "Anime/Demon Slayer", defaultAnimation: "thunder-split", elemental: true });
registerStyle({ id: "Wind", label: "Wind", category: "Anime/Demon Slayer", defaultAnimation: "wind-gust", elemental: true });
registerStyle({ id: "Insect", label: "Insect", category: "Anime/Demon Slayer", defaultAnimation: "insect-flutter", elemental: true });
registerStyle({ id: "Stone", label: "Stone", category: "Anime/Demon Slayer", defaultAnimation: "stone-crush", elemental: true });
registerStyle({ id: "Sound", label: "Sound", category: "Anime/Demon Slayer", defaultAnimation: "sound-stretch", elemental: true });
registerStyle({ id: "Serpent", label: "Serpent", category: "Anime/Demon Slayer", defaultAnimation: "serpent-eat", elemental: true });
registerStyle({ id: "Sun", label: "Sun", category: "Anime/Demon Slayer", defaultAnimation: "sun-implode", elemental: true });

/* Wind animation alias (registered inline above via defaultAnimation "wind-gust") */
registerAnimation({ id: "wind-gust", label: "Wind · Gust", effect: "Wind" });

/* Styles — Anime / Original Anime */
registerStyle({ id: "Kitsune", label: "Kitsune", category: "Anime/Original Anime", defaultAnimation: "kitsune-mirror", elemental: true });
registerStyle({ id: "Koi", label: "Koi", category: "Anime/Original Anime", defaultAnimation: "koi-arc", elemental: true });
registerStyle({ id: "Sigil", label: "Sigil", category: "Anime/Original Anime", defaultAnimation: "sigil-spin", elemental: true });
registerStyle({ id: "Spirit", label: "Spirit", category: "Anime/Original Anime", defaultAnimation: "spirit-float", elemental: true });
