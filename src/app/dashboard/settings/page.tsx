import PageContainer from '@/components/layout/page-container';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ExpenseCategoriesPanel } from '@/features/settings/components/expense-categories-panel';
import { RevenueSourcesPanel } from '@/features/settings/components/revenue-sources-panel';

export default function SettingsPage() {
  return (
    <PageContainer
      pageTitle='Settings'
      pageDescription='Manage expense categories and revenue sources.'
    >
      <Tabs defaultValue='expense-categories'>
        <TabsList>
          <TabsTrigger value='expense-categories'>Expense categories</TabsTrigger>
          <TabsTrigger value='revenue-sources'>Revenue sources</TabsTrigger>
        </TabsList>
        <TabsContent value='expense-categories'>
          <ExpenseCategoriesPanel />
        </TabsContent>
        <TabsContent value='revenue-sources'>
          <RevenueSourcesPanel />
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
