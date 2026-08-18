import type { IconProps } from "../types";
import ThemedAssetIcon from "../ThemedAssetIcon";
import darkIcon from "../svg/N30x30OptionsEyesopen.dark.svg";
import lightIcon from "../svg/N30x30OptionsEyesopen.light.svg";
import darkIconRaw from "../svg/N30x30OptionsEyesopen.dark.svg?raw";
import lightIconRaw from "../svg/N30x30OptionsEyesopen.light.svg?raw";

const N30x30OptionsEyesopen = (props: IconProps) => {
    return (
        <ThemedAssetIcon
            {...props}
            alt="Eyesopen"
            lightSrc={lightIcon}
            darkSrc={darkIcon}
            lightRaw={lightIconRaw}
            darkRaw={darkIconRaw}
            defaultWidth={30}
            defaultHeight={30}
        />
    );
};

export default N30x30OptionsEyesopen;
