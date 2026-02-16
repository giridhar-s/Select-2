import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ClearIcon from '@mui/icons-material/Clear'
import CheckBoxIcon from '@mui/icons-material/CheckBox'
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank'
import type { SelectOption, CustomMultiSelectProps } from './selectTypes'
import './CustomSelect.css'

const ITEM_HEIGHT = 36

export default function CustomMultiSelect({
    options,
    value,
    onChange,
    placeholder = 'Select...',
    disabled = false,
    maxDropdownHeight = 300,
    selectedOptionColor,
    defaultOptionBgColor,
    fontSize,
    iconSize,
    separatorSize,
    height,
    width,
    onOptionSelect,
}: CustomMultiSelectProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [search, setSearch] = useState('')
    const [highlightIndex, setHighlightIndex] = useState(0)

    const wrapperRef = useRef<HTMLDivElement>(null)
    const scrollRef = useRef<HTMLDivElement>(null)
    const searchRef = useRef<HTMLInputElement>(null)

    // --- O(1) lookup set for selected values ---
    const selectedSet = useMemo(() => {
        return new Set(value.map(v => v.value))
    }, [value])

    // --- Filtered options ---
    const filtered = useMemo(() => {
        if (!search) return options
        const q = search.toLowerCase()
        return options.filter(o => o.label.toLowerCase().includes(q))
    }, [options, search])

    const isAllSelected = useMemo(() => {
        return filtered.length > 0 && filtered.every(o => selectedSet.has(o.value))
    }, [filtered, selectedSet])

    // --- Virtualizer ---
    const virtualizer = useVirtualizer({
        count: filtered.length + 1, // +1 for Select All
        getScrollElement: () => scrollRef.current,
        estimateSize: () => ITEM_HEIGHT,
        overscan: 8,
    })

    // --- Click outside ---
    useEffect(() => {
        if (!isOpen) return
        function handleClick(e: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [isOpen])

    // --- Focus search on open ---
    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => searchRef.current?.focus())
        } else {
            setSearch('')
            setHighlightIndex(0)
        }
    }, [isOpen])

    // --- Reset highlight when search changes ---
    useEffect(() => {
        setHighlightIndex(0)
    }, [search])

    // --- Toggle option ---
    const toggleOption = useCallback(
        (option: SelectOption) => {
            let newValue: SelectOption[]
            if (selectedSet.has(option.value)) {
                newValue = value.filter(v => v.value !== option.value)
            } else {
                newValue = [...value, option]
            }
            onChange(newValue)
            onOptionSelect?.(newValue)
        },
        [selectedSet, value, onChange, onOptionSelect],
    )

    const toggleSelectAll = useCallback(() => {
        let newValue: SelectOption[]
        if (isAllSelected) {
            // Remove current filtered options from selection
            const filteredValues = new Set(filtered.map(o => o.value))
            newValue = value.filter(v => !filteredValues.has(v.value))
        } else {
            // Add all current filtered options to selection
            const currentValues = new Set(value.map(v => v.value))
            const toAdd = filtered.filter(o => !currentValues.has(o.value))
            newValue = [...value, ...toAdd]
        }
        onChange(newValue)
        onOptionSelect?.(newValue)
    }, [isAllSelected, filtered, value, onChange, onOptionSelect])

    // --- Remove chip ---
    const removeChip = useCallback(
        (e: React.MouseEvent, optionValue: string | number) => {
            e.stopPropagation()
            const newValue = value.filter(v => v.value !== optionValue)
            onChange(newValue)
            onOptionSelect?.(newValue)
        },
        [value, onChange, onOptionSelect],
    )

    // --- Clear all ---
    const handleClearAll = useCallback(
        (e: React.MouseEvent) => {
            e.stopPropagation()
            onChange([])
            onOptionSelect?.([])
        },
        [onChange, onOptionSelect],
    )

    // --- Keyboard navigation ---
    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (!isOpen) {
                if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                    e.preventDefault()
                    setIsOpen(true)
                }
                return
            }

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault()
                    setHighlightIndex(prev => {
                        const next = Math.min(prev + 1, filtered.length)
                        virtualizer.scrollToIndex(next, { align: 'auto' })
                        return next
                    })
                    break
                case 'ArrowUp':
                    e.preventDefault()
                    setHighlightIndex(prev => {
                        const next = Math.max(prev - 1, 0)
                        virtualizer.scrollToIndex(next, { align: 'auto' })
                        return next
                    })
                    break
                case 'Enter':
                    e.preventDefault()
                    if (highlightIndex === 0) {
                        toggleSelectAll()
                    } else if (filtered[highlightIndex - 1]) {
                        toggleOption(filtered[highlightIndex - 1])
                    }
                    break
                case 'Escape':
                    e.preventDefault()
                    setIsOpen(false)
                    break
                case 'Backspace':
                    if (!search && value.length > 0) {
                        const newValue = value.slice(0, -1)
                        onChange(newValue)
                        onOptionSelect?.(newValue)
                    }
                    break
            }
        },
        [isOpen, filtered, highlightIndex, toggleOption, toggleSelectAll, search, value, onChange, onOptionSelect, virtualizer],
    )

    const wrapperClass = [
        'custom-select-wrapper',
        isOpen && 'is-open',
        disabled && 'is-disabled',
        'is-multi',
    ]
        .filter(Boolean)
        .join(' ')

    const dynamicStyles = {
        '--cs-item-selected': selectedOptionColor,
        '--cs-item-bg': defaultOptionBgColor,
        '--cs-font-size': fontSize,
        '--cs-icon-size': iconSize,
        '--cs-separator-size': separatorSize,
        '--cs-trigger-height': height,
        '--cs-wrapper-width': width,
    } as React.CSSProperties

    // For limiting trigger growth: if more than 3, show count or "..."
    const displayedValue = useMemo(() => {
        if (value.length === 0) return null
        if (value.length <= 2) return value
        return [...value.slice(0, 2), { label: '...', value: 'ellipsis' } as SelectOption]
    }, [value])

    return (
        <div className={wrapperClass} ref={wrapperRef} onKeyDown={handleKeyDown} style={dynamicStyles}>
            {/* Trigger */}
            <div
                className="custom-select-trigger"
                tabIndex={disabled ? -1 : 0}
                role="combobox"
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                onClick={() => !disabled && setIsOpen(prev => !prev)}
            >
                {value.length === 0 ? (
                    <span className="custom-select-trigger-text custom-select-placeholder">
                        {placeholder}
                    </span>
                ) : (
                    <div className="custom-select-chips">
                        {displayedValue?.map((v, i) => (
                            v.value === 'ellipsis' ? (
                                <span key="ellipsis" className="custom-select-ellipsis">...</span>
                            ) : (
                                <span key={v.value} className="custom-select-chip">
                                    <span className="custom-select-chip-label">{v.label}</span>
                                    <button
                                        className="custom-select-chip-remove"
                                        onClick={e => removeChip(e, v.value)}
                                        aria-label={`Remove ${v.label}`}
                                        type="button"
                                    >
                                        <ClearIcon className="custom-select-icon-xs" />
                                    </button>
                                </span>
                            )
                        ))}
                    </div>
                )}

                <div className="custom-select-actions">
                    {value.length > 0 && (
                        <button
                            className="custom-select-clear"
                            onClick={handleClearAll}
                            aria-label="Clear all"
                            type="button"
                        >
                            <ClearIcon className="custom-select-icon" />
                        </button>
                    )}
                    <span className="custom-select-separator" />
                    <ExpandMoreIcon className="custom-select-chevron" />
                </div>
            </div>

            {/* Dropdown */}
            {isOpen && (
                <div className="custom-select-dropdown" role="listbox" aria-multiselectable="true">
                    {/* Search */}
                    <div className="custom-select-search-wrap">
                        <input
                            ref={searchRef}
                            className="custom-select-search"
                            type="text"
                            placeholder="Search..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Virtualized list */}
                    {filtered.length === 0 ? (
                        <div className="custom-select-no-results">No options found</div>
                    ) : (
                        <div
                            ref={scrollRef}
                            className="custom-select-list-container"
                            style={{ maxHeight: maxDropdownHeight }}
                        >
                            <div
                                className="custom-select-list-inner"
                                style={{ height: virtualizer.getTotalSize() }}
                            >
                                {virtualizer.getVirtualItems().map(virtualRow => {
                                    if (virtualRow.index === 0) {
                                        // "Select All" item
                                        const isHighlighted = highlightIndex === 0
                                        return (
                                            <div
                                                key="select-all"
                                                className={`custom-select-item select-all-item ${isHighlighted ? 'is-highlighted' : ''}`}
                                                style={{
                                                    height: virtualRow.size,
                                                    transform: `translateY(${virtualRow.start}px)`,
                                                }}
                                                onClick={toggleSelectAll}
                                                onMouseEnter={() => setHighlightIndex(0)}
                                            >
                                                <span className="custom-select-checkbox">
                                                    {isAllSelected ? (
                                                        <CheckBoxIcon className="checkbox-icon-active" />
                                                    ) : (
                                                        <CheckBoxOutlineBlankIcon className="checkbox-icon-inactive" />
                                                    )}
                                                </span>
                                                <span className="custom-select-item-label">
                                                    Select All
                                                </span>
                                            </div>
                                        )
                                    }

                                    const option = filtered[virtualRow.index - 1]
                                    const isSelected = selectedSet.has(option.value)
                                    const isHighlighted = highlightIndex === virtualRow.index

                                    const itemClass = [
                                        'custom-select-item',
                                        isSelected && 'is-selected',
                                        isHighlighted && 'is-highlighted',
                                    ]
                                        .filter(Boolean)
                                        .join(' ')

                                    return (
                                        <div
                                            key={virtualRow.key}
                                            className={itemClass}
                                            style={{
                                                height: virtualRow.size,
                                                transform: `translateY(${virtualRow.start}px)`,
                                            }}
                                            onClick={() => toggleOption(option)}
                                            onMouseEnter={() =>
                                                setHighlightIndex(virtualRow.index)
                                            }
                                        >
                                            <span className="custom-select-checkbox">
                                                {isSelected ? (
                                                    <CheckBoxIcon className="checkbox-icon-active" />
                                                ) : (
                                                    <CheckBoxOutlineBlankIcon className="checkbox-icon-inactive" />
                                                )}
                                            </span>
                                            <span className="custom-select-item-label">
                                                {option.label}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
