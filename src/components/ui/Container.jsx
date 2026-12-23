const widths = {
  default: "max-w-7xl",
  medium: "max-w-5xl",
  narrow: "max-w-4xl",
  full: "max-w-full",
};

export default function Container({ as: Tag = "div", size = "default", className = "", children, ...props }) {
  const maxWidth = widths[size] || widths.default;
  return (
    <Tag className={`mx-auto w-full ${maxWidth} px-5 sm:px-8 ${className}`} {...props}>
      {children}
    </Tag>
  );
}
