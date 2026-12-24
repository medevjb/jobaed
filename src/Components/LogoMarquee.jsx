const renderItems = (icons, repeat) => (
    Array.from({ length: repeat }).flatMap((_, i) =>
        icons.map((item, j) => (
            <div className="logo-item" key={`${i}-${j}`}>
                <i className={item.icon}></i> <span>{item.label}</span>
            </div>
        ))
    )
);

function MarqueeRow({ position, icons, repeat, reverse = false, duplicate = false }) {
    const contentClass = `marquee-content ${reverse ? 'reverse' : ''}`.trim();

    return (
        <div className={`marquee-wrapper marquee-${position}`}>
            <div className={contentClass}>{renderItems(icons, repeat)}</div>
            {duplicate && <div className={contentClass}>{renderItems(icons, repeat)}</div>}
        </div>
    );
}

export default function LogoMarquee({ className, topIcons, bottomIcons, repeat = 10, duplicate = false }) {
    return (
        <div className={className} aria-hidden="true" data-nosnippet="">
            <MarqueeRow position="top" icons={topIcons} repeat={repeat} duplicate={duplicate} />
            <MarqueeRow position="bottom" icons={bottomIcons} repeat={repeat} reverse duplicate={duplicate} />
        </div>
    );
}
