interface SearchBarProps {
    placeholder?: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function SearchBar({ placeholder, value, onChange }: SearchBarProps) {
    return (
        <input
            type="search"
            placeholder={placeholder}
            aria-label={placeholder}
            value={value}
            onChange={onChange}
            className="border-4 border-slate-900 rounded-lg p-2 m-4 w-72 max-w-full shadow-[4px_4px_0_0_rgba(0,0,0,0.3)] focus:outline-none focus:ring-4 focus:ring-yellow-300"
        />
    )
}
