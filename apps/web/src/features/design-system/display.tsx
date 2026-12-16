"use client";

import type { ReactNode } from "react";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Block, Frame, Section } from "@/features/design-system/parts";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/components/accordion";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty";
import { Grid } from "@workspace/ui/components/grid";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@workspace/ui/components/item";
import { CountList, Metric, Panel, SplitRows } from "@workspace/ui/components/panel";
import { Separator } from "@workspace/ui/components/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@workspace/ui/components/sidebar";
import { Sparkline } from "@workspace/ui/components/sparkline";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { TrendChart } from "@workspace/ui/components/trend-chart";

const events = [
  { event: "Fall of Constantinople", year: "1453", status: "Verified" },
  { event: "Battle of Marathon", year: "490 BCE", status: "Verified" },
  { event: "Burning of the Library of Alexandria", year: "48 BCE", status: "Disputed" },
];

const series = [
  { label: "1000", value: 34 },
  { label: "1100", value: 34 },
  { label: "1200", value: 39 },
  { label: "1300", value: 39 },
  { label: "1400", value: 49 },
  { label: "1500", value: 49 },
];

export function Display(): ReactNode {
  return (
    <>
      <Section
        id="navigation"
        title="Navigation and layout"
        note="The app is a sidebar and one column. Grid draws its own hairline guides."
      >
        <Block name="Tabs" use="pill switches a view in place. line heads a section.">
          <Frame>
            <Tabs defaultValue="summary">
              <TabsList>
                <TabsTrigger value="summary">Summary</TabsTrigger>
                <TabsTrigger value="sources">Sources</TabsTrigger>
              </TabsList>
              <TabsContent value="summary" className="mt-3">
                <p className="text-sm text-muted-foreground">
                  A 53-day siege that ended the Byzantine Empire.
                </p>
              </TabsContent>
              <TabsContent value="sources" className="mt-3">
                <p className="text-sm text-muted-foreground">
                  Five sources found. Three were written by eyewitnesses.
                </p>
              </TabsContent>
            </Tabs>
            <div className="w-full">
              <Tabs defaultValue="east">
                <TabsList variant="line">
                  <TabsTrigger value="east">East</TabsTrigger>
                  <TabsTrigger value="west">West</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </Frame>
        </Block>

        <Block name="Sidebar" use="Muted rows. The active row takes ink and the hover wash.">
          <Frame>
            <div className="overflow-hidden rounded-4xl shadow-card">
              <SidebarProvider className="h-56 min-h-0 w-64">
                <Sidebar collapsible="none">
                  <SidebarContent>
                    <SidebarGroup>
                      <SidebarGroupLabel>Recent events</SidebarGroupLabel>
                      <SidebarMenu>
                        <SidebarMenuItem>
                          <SidebarMenuButton isActive>
                            <span>Battle of Marathon</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                          <SidebarMenuButton>
                            <span>The Silk Road</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                          <SidebarMenuButton>
                            <span>An event with a title too long for the sidebar</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      </SidebarMenu>
                    </SidebarGroup>
                  </SidebarContent>
                </Sidebar>
              </SidebarProvider>
            </div>
          </Frame>
        </Block>

        <Block name="Grid" use="Column guides and crosshairs for a layout band.">
          <Grid columns={{ base: 1, md: 3 }} crosshairs="corners">
            <Grid.Cell>
              <p className="type-label text-muted-foreground">Began</p>
              <p className="text-sm font-medium">6 April 1453</p>
            </Grid.Cell>
            <Grid.Cell>
              <p className="type-label text-muted-foreground">Ended</p>
              <p className="text-sm font-medium">29 May 1453</p>
            </Grid.Cell>
            <Grid.Cell>
              <p className="type-label text-muted-foreground">Lasted</p>
              <p className="text-sm font-medium">53 days</p>
            </Grid.Cell>
          </Grid>
        </Block>
      </Section>

      <Section
        id="data"
        title="Data display"
        note="Panels sit one step above the page with a fill step and a soft shadow."
      >
        <Block name="Card" use="A titled group with an optional action and footer.">
          <div className="max-w-md">
            <Card>
              <CardHeader>
                <CardTitle>Fall of Constantinople</CardTitle>
                <CardDescription>Byzantine Empire, 1453</CardDescription>
                <CardAction>
                  <Badge variant="brand">Verified</Badge>
                </CardAction>
              </CardHeader>
              <CardContent>
                Ottoman forces under Mehmed II took the city after a 53-day siege.
              </CardContent>
              <CardFooter>
                <Button size="sm">Read more</Button>
              </CardFooter>
            </Card>
          </div>
        </Block>

        <Block name="Panel and Metric" use="Numbers about an era or a set of events.">
          <div className="grid gap-3 md:grid-cols-2">
            <Metric label="Sources" value="49" detail="found">
              <Sparkline values={series.map((point) => point.value)} />
            </Metric>
            <Metric label="Surviving copies" value="0" detail="known">
              <Sparkline values={[]} />
            </Metric>
            <Panel id="ds-count" title="Events by topic">
              <CountList
                rows={[
                  { label: "War", count: 5 },
                  { label: "Trade", count: 3 },
                  { label: "Science", count: 1 },
                ]}
              />
            </Panel>
            <Panel id="ds-split" title="Events by status">
              <SplitRows
                rows={[
                  { label: "Verified", value: 4 },
                  { label: "Legend", value: 2 },
                  { label: "Disputed", value: 1 },
                ]}
              />
            </Panel>
          </div>
        </Block>

        <Block name="TrendChart" use="One series over time. The latest point is filled.">
          <Frame>
            <TrendChart
              points={series}
              label="Events per century"
              formatTick={(value) => `${value}`}
            />
          </Frame>
        </Block>

        <Block name="Table" use="Rows to compare. Numbers are tabular.">
          <div className="overflow-hidden rounded-4xl bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((row) => (
                  <TableRow key={row.event}>
                    <TableCell>{row.event}</TableCell>
                    <TableCell>{row.year}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{row.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Block>

        <Block name="Item" use="One row of a list, with an optional action.">
          <div className="max-w-md">
            <ItemGroup>
              <Item variant="outline">
                <ItemContent>
                  <ItemTitle>The Histories</ItemTitle>
                  <ItemDescription>Herodotus, about 430 BCE</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button variant="secondary" size="sm">
                    Open
                  </Button>
                </ItemActions>
              </Item>
              <Item variant="muted" size="sm">
                <ItemContent>
                  <ItemTitle>The Alexiad</ItemTitle>
                  <ItemDescription>Anna Komnene, about 1148</ItemDescription>
                </ItemContent>
              </Item>
            </ItemGroup>
          </div>
        </Block>

        <Block name="Accordion" use="Detail that most people do not need at first.">
          <div className="max-w-md">
            <Accordion defaultValue={["original"]}>
              <AccordionItem value="original">
                <AccordionTrigger>Original account</AccordionTrigger>
                <AccordionContent>
                  The city was taken on a Tuesday, at the third hour after sunrise.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="facts">
                <AccordionTrigger>Sources this answer used</AccordionTrigger>
                <AccordionContent>Doukas, Kritoboulos, Nicolo Barbaro.</AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </Block>

        <Block name="Separator" use="A hairline between groups.">
          <Frame>
            <div className="flex h-5 items-center gap-3 text-sm text-muted-foreground">
              <span>Greece</span>
              <Separator orientation="vertical" />
              <span>Herodotus</span>
              <Separator orientation="vertical" />
              <span>Book 7</span>
            </div>
          </Frame>
        </Block>

        <Block name="Empty" use="A list or search with nothing in it. Say what to do next.">
          <div className="rounded-4xl bg-card shadow-card">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <HugeiconsIcon icon={Search01Icon} />
                </EmptyMedia>
                <EmptyTitle>No events yet</EmptyTitle>
                <EmptyDescription>Pick an era to see what happened.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button size="sm">New event</Button>
              </EmptyContent>
            </Empty>
          </div>
        </Block>
      </Section>
    </>
  );
}
