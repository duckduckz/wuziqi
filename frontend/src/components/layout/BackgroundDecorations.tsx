export function BackgroundDecorations() {
    return (
        <div className="arena-decoration-layer" aria-hidden="true">
            <img 
                src="/assets/decorations/sakura-left.webp"
                alt=""
                loading="lazy"
                decoding="async"
                className="arena-decoration arena-decoration--sakura-left"
            />

            <img 
                src="/assets/decorations/sakura-right.webp"
                alt=""
                loading="lazy"
                decoding="async"
                className="arena-decoration arena-decoration--sakura-right"
            />

            <img
                src="/assets/decorations/petal.webp"
                alt=""
                loading="lazy"
                decoding="async"
                className="arena-decoration arena-decoration--petals"
            />

        </div>
    );
}