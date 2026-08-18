import type { IconProps } from "../types";
import ThemedAssetIcon from "../ThemedAssetIcon";
import darkIcon from "../svg/N30x30OptionsList.dark.svg";
import lightIcon from "../svg/N30x30OptionsList.light.svg";
import darkIconRaw from "../svg/N30x30OptionsList.dark.svg?raw";
import lightIconRaw from "../svg/N30x30OptionsList.light.svg?raw";

const N30x30OptionsList = (props: IconProps) => {
    return (
        <ThemedAssetIcon
            {...props}
            alt="List"
            lightSrc={lightIcon}
            darkSrc={darkIcon}
            lightRaw={lightIconRaw}
            darkRaw={darkIconRaw}
            defaultWidth={30}
            defaultHeight={30}
        />
    );
};

export default N30x30OptionsList;
