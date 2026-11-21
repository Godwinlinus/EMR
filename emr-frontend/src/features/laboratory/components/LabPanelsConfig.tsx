import type { ReactNode } from "react";

interface RecordTabPanel {
    value: string;
    content: ReactNode;
}

interface RecordTabPanelsProps {
    panels: RecordTabPanel[];
    activeTab: string;
}

export default function LabTabPanels({
    panels,
    activeTab,
}: RecordTabPanelsProps) {
    
    return (
        <div>
            {panels.map(({ value, content }) => {
                const isActive = activeTab === value;

                return (
                    <section
                        key={value}
                        id={`panel-${value}`}
                        role="tabpanel"
                        aria-labelledby={`tab-${value}`}
                        hidden={!isActive}
                        tabIndex={0}
                    >
                        {content}
                    </section>
                );
            })}
        </div>
    );
}