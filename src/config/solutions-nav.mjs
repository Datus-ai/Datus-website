/** Shared Solutions groups for the React and static-blog navigation. */
export function solutionGroups(labels, growth) {
  return [
    {
      label: labels.byUseCase,
      links: [
        { label: labels.semanticLayer, href: "/solutions/semantic-layer/", description: labels.semanticLayerDesc },
        { label: labels.ontology, href: "/solutions/ontology/", description: labels.ontologyDesc },
        { label: labels.aiBi, href: "/solutions/ai-bi/", description: labels.aiBiDesc },
        { label: labels.aiChatbot, href: "/chatbot/", description: labels.aiChatbotDesc },
        { label: labels.composableAnalytics, href: "/solutions/composable-analytics/", description: labels.composableAnalyticsDesc },
        { label: growth.embeddedNav, href: "/solutions/embedded-analytics/", description: growth.embeddedDesc },
      ],
    },
    {
      label: labels.byIndustry,
      links: [
        { label: labels.retailAnalytics, href: "/solutions/retail-analytics/", description: labels.retailAnalyticsDesc },
        { label: labels.manufacturingAnalytics, href: "/solutions/manufacturing-analytics/", description: labels.manufacturingAnalyticsDesc },
        { label: labels.financialServices, href: "/solutions/financial-services-analytics/", description: labels.financialServicesDesc },
      ],
    },
  ];
}
