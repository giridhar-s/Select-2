export interface SelectOption {
    value: string | number
    label: string
}

export interface BaseSelectProps {
    options: SelectOption[]
    placeholder?: string
    disabled?: boolean
    maxDropdownHeight?: number
    
    // Style Props
    selectedOptionColor?: string
    defaultOptionBgColor?: string
    fontSize?: string
    iconSize?: string
    separatorSize?: string
    height?: string
    width?: string

    // Callbacks
    onOptionSelect?: (option: SelectOption | SelectOption[]) => void
}

export interface CustomSelectProps extends BaseSelectProps {
    value: SelectOption | null
    onChange: (option: SelectOption | null) => void
}

export interface CustomMultiSelectProps extends BaseSelectProps {
    value: SelectOption[]
    onChange: (options: SelectOption[]) => void
}
