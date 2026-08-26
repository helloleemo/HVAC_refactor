import ClearIcon from "@mui/icons-material/Clear";
import { IconButton, InputAdornment, TextField, type SxProps, type Theme } from "@mui/material";

type SearchBarProps = {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    sx?: SxProps<Theme>;
};

const SearchBar = ({
    value,
    onChange,
    placeholder = "搜尋",
    sx,
}: SearchBarProps) => {
    const handleClear = () => onChange("");

    return (
        <TextField
            size="small"
            placeholder={placeholder}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            slotProps={{
                input: {
                    endAdornment: value ? (
                        <InputAdornment position="end">
                            <IconButton
                                aria-label="clear search"
                                edge="end"
                                onClick={handleClear}
                                onMouseDown={(event) => event.preventDefault()}
                                size="small"
                            >
                                <ClearIcon fontSize="small" />
                            </IconButton>
                        </InputAdornment>
                    ) : undefined,
                },
            }}
            sx={sx}
        />
    );
};

export default SearchBar;
