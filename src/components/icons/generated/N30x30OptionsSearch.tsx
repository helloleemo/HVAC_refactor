import type { IconProps } from "../types";
import ThemedAssetIcon from "../ThemedAssetIcon";
import darkIcon from "../svg/N30x30OptionsSearch.dark.svg";
import lightIcon from "../svg/N30x30OptionsSearch.light.svg";
import darkIconRaw from "../svg/N30x30OptionsSearch.dark.svg?raw";
import lightIconRaw from "../svg/N30x30OptionsSearch.light.svg?raw";

const N30x30OptionsSearch = (props: IconProps) => {
    return (
        <ThemedAssetIcon
            {...props}
            alt="Search"
            lightSrc={lightIcon}
            darkSrc={darkIcon}
            lightRaw={lightIconRaw}
            darkRaw={darkIconRaw}
            defaultWidth={30}
            defaultHeight={30}
        />
    );
};

export default N30x30OptionsSearch;
