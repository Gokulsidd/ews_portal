import { apps } from "@/config/apps";

export { apps };

const sizes = {
  xs: "size-6 rounded-md [&_svg]:size-3",
  sm: "size-8 rounded-lg [&_svg]:size-4",
  md: "size-10 rounded-xl [&_svg]:size-4.5",
  lg: "size-12 rounded-xl [&_svg]:size-5",
};

export default function AppIcon({ app, size = "md", className = "" }) {
  const item = apps[app];
  if (!item) return null;
  const { icon: Icon, tint } = item;
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center border bg-gradient-to-b ${tint} ${sizes[size]} ${className}`}
    >
      <Icon strokeWidth={1.85} />
    </span>
  );
}
