import type { IconProps } from "../types";
import ThemedAssetIcon from "../ThemedAssetIcon";
import darkIcon from "../svg/N30x30ArrowRight.dark.svg";
import lightIcon from "../svg/N30x30ArrowRight.light.svg";
import darkIconRaw from "../svg/N30x30ArrowRight.dark.svg?raw";
import lightIconRaw from "../svg/N30x30ArrowRight.light.svg?raw";

const N30x30ArrowRight = (props: IconProps) => {
    return (
        <ThemedAssetIcon
            {...props}
            alt="Right"
            lightSrc={lightIcon}
            darkSrc={darkIcon}
            lightRaw={lightIconRaw}
            darkRaw={darkIconRaw}
            defaultWidth={30}
            defaultHeight={30}
        />
    );
};

export default N30x30ArrowRight;

