import { FeedbackCount } from "@/components/clients/client-feedback";
import { FeedbackHistory } from "@/components/clients/feedback-history";
import { ExcludedDeals } from "@/components/deals/excluded-deals";
import { RecommendedDeals } from "@/components/deals/recommended-deals";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ClientDetail, Recommendations } from "@/lib/api/types";

export function ClientTabs({
  client,
  recommendations,
}: {
  client: ClientDetail;
  recommendations: Recommendations;
}) {
  const tabs = [
    { value: "recommended", label: "Recommended", count: recommendations.recommended.length },
    { value: "excluded", label: "Excluded", count: recommendations.excluded.length },
    {
      value: "feedback",
      label: "Feedback",
      count: <FeedbackCount initial={client.feedback.length} />,
    },
    { value: "insights", label: "Insights" },
  ];

  return (
    <Tabs defaultValue="recommended" className="gap-4">
      <TabsList className="h-9.5">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="px-3 text-[13px]">
            {tab.label}
            {tab.count !== undefined && (
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {tab.count}
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="recommended">
        <RecommendedDeals deals={recommendations.recommended} client={client} />
      </TabsContent>
      <TabsContent value="excluded">
        <ExcludedDeals deals={recommendations.excluded} />
      </TabsContent>
      <TabsContent value="feedback">
        <FeedbackHistory feedback={client.feedback} recommendations={recommendations} />
      </TabsContent>
      <TabsContent value="insights">
        <Empty className="border bg-background">
          <EmptyHeader>
            <EmptyTitle>Insights are coming soon</EmptyTitle>
            <EmptyDescription>
              Market suggestions and signals from calls and feedback will appear here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </TabsContent>
    </Tabs>
  );
}

export function ClientTabsSkeleton() {
  return <Skeleton className="h-9.5 w-md rounded-lg" />;
}
