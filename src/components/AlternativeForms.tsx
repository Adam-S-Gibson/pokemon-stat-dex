import { Link } from "react-router";

interface ImageData {
  imageUrl?: string;
  imageAltText?: string;
  href?: string;
}

interface AlternativeFormsProps {
  images?: ImageData[];
}

const EMPTY_IMAGES: readonly ImageData[] = [];

export const AlternativeForms = ({
  images = EMPTY_IMAGES as ImageData[],
}: AlternativeFormsProps) => {
  if (images.length === 0) {
    return (
      <div className="pixel-panel-flat p-4">
        <h2 className="font-pixel text-sm md:text-base mb-2">
          Alternative Forms
        </h2>
        <p className="text-base">No alternative forms.</p>
      </div>
    );
  }

  return (
    <div className="pixel-panel-flat p-4">
      <h2 className="font-pixel text-sm md:text-base mb-4">
        Alternative Forms
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((image) => {
          const body = (
            <>
              <img
                alt={image.imageAltText}
                className="object-contain w-full h-32 md:h-40"
                src={image.imageUrl}
                style={{ aspectRatio: "200/200" }}
                width="200"
                height="200"
              />
              <p className="text-center mt-2 text-(--color-gb-shadow)">
                {image.imageAltText}
              </p>
            </>
          );
          const className =
            "flex flex-col items-center p-2 bg-(--color-gb-off) border-2 border-(--color-gb-ink)";
          const key = image.imageAltText ?? image.imageUrl;
          return image.href ? (
            <Link
              key={key}
              to={image.href}
              className={`${className} hover:translate-y-px transition-transform`}
            >
              {body}
            </Link>
          ) : (
            <div key={key} className={className}>
              {body}
            </div>
          );
        })}
      </div>
    </div>
  );
};
