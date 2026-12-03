'use client';

import feather from 'feather-icons';

export default function FeatherIcon({
  name,
  size = 20,
  strokeWidth = 2,
  className = '',
  style = {},
  fill = 'none',
  color = 'currentColor',
}) {
  const icon = feather.icons[name];
  if (!icon) return null;

  const svgHtml = icon.toSvg({
    width: size,
    height: size,
    'stroke-width': strokeWidth,
    fill,
    color,
    class: className,
  });

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 0,
        ...style,
      }}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
}

