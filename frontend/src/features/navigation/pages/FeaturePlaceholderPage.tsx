import { Construction } from "lucide-react";
import { Panel } from '@/components/ui/Panel';

interface FeaturePlaceholderPageProps {
    title: string;
    description: string;
    plannedPhase?: string;
}

export function FeaturePlaceHolderPage({
    title,
    description,
    plannedPhase,
}: FeaturePlaceholderPageProps) {
    return (
        <section className="mx-auto max-w-5xl space-y-6">
            <div>
                <p className="mb-2 text-sm font-semibold text-cyan-300">
                    CloudBoard Arena
                </p>

                <h2 className="text-3xl font-bold text-white sm:text-4xl">
                    {title}
                </h2>

                <p className="mt-2 text-slate-300">
                    {description}
                </p>
            </div>

            <Panel tone="strong">
                <div className="flex items-start gap-4">
                    <div
                        className="
                            flex h-12 w-12 shrink-0
                            items-center justify-center
                            rounded-xl bg-cyan-400/10
                            text-cyan-300
                            "
                    >
                        <Construction size={24} />
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-lg font-bold text-white">
                            Page implementation coming later
                        </h3>

                        <p className="text-sm leading-6 text-slate-300">
                            This route and the shared application layout
                            are implemented. The actual feature,
                            backend interactions, and page-specific
                            design will be added in a later phase.
                        </p>

                        {plannedPhase && (
                            <p className="text-xs text-cyan-300">
                                Planned: {plannedPhase}
                            </p>
                        )}
                    </div>
                </div>
            </Panel>
        </section>
    );
}
