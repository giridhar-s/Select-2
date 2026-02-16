import { useState, useMemo } from 'react'
import CustomSelect from './CustomSelect'
import CustomMultiSelect from './CustomMultiSelect'
import type { SelectOption } from './selectTypes'
import './App.css'

const OPTION_COUNT = 50_000

function App() {
    // Generate 50k options once
    const options: SelectOption[] = useMemo(
        () =>
            Array.from({ length: OPTION_COUNT }, (_, i) => ({
                value: i,
                label: `Option ${i + 1}`,
            })),
        [],
    )

    const [singleValue, setSingleValue] = useState<SelectOption | null>(null)
    const [multiValue, setMultiValue] = useState<SelectOption[]>([])

    const handleSingleSelect = (option: SelectOption | SelectOption[] | null) => {
        console.log('Single Select changed:', option)
    }

    const handleMultiSelect = (options: SelectOption | SelectOption[]) => {
        console.log('Multi Select changed:', options)
    }

    return (
        <main className="app-container">
            <header className="app-header">
                <h1 className="app-title">Premium Custom Select</h1>
                <p className="app-subtitle">
                    Virtualized and High-Performance —{' '}
                    <strong>{OPTION_COUNT.toLocaleString()}</strong> options handled with ease.
                </p>
            </header>

            <div className="demo-layout">
                {/* Main Demo Section */}
                <div className="demo-main-grid">
                    {/* Single Select */}
                    <section className="demo-card">
                        <h2 className="demo-card-title">Single Select</h2>
                        <p className="demo-card-desc">
                            Search inside the dropdown. MUI icons applied.
                        </p>
                        <CustomSelect
                            options={options}
                            value={singleValue}
                            onChange={setSingleValue}
                            onOptionSelect={handleSingleSelect}
                            placeholder="Choose an option..."
                            width="100%"
                        />
                    </section>

                    {/* Multi Select */}
                    <section className="demo-card">
                        <h2 className="demo-card-title">Multi Select</h2>
                        <p className="demo-card-desc">
                            Select All feature, checkboxes, and limited trigger growth.
                        </p>
                        <CustomMultiSelect
                            options={options}
                            value={multiValue}
                            onChange={setMultiValue}
                            onOptionSelect={handleMultiSelect}
                            placeholder="Choose options..."
                            width="100%"
                        />
                    </section>
                </div>
            </div>
        </main>
    )
}

export default App
