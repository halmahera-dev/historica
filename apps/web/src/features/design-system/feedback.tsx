"use client";

import type { ReactNode } from "react";

import { ChatRail } from "@/features/chat/chat-rail";
import { MapPreview } from "@/features/chat/previews";
import { Block, Frame, Row, Section } from "@/features/design-system/parts";

import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert";
import { Bubble, BubbleContent } from "@workspace/ui/components/bubble";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import { Message, MessageContent, MessageFooter } from "@workspace/ui/components/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@workspace/ui/components/message-scroller";
import { Progress } from "@workspace/ui/components/progress";
import { Reveal } from "@workspace/ui/components/reveal";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { Spinner } from "@workspace/ui/components/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip";
import {
  SdkButton,
  SdkField,
  SdkFieldError,
  SdkFieldLabel,
  SdkInput,
  SdkMenu,
  SdkMenuContent,
  SdkMenuItem,
  SdkMenuSeparator,
  SdkMenuTrigger,
  SdkPopover,
  SdkPopoverClose,
  SdkPopoverContent,
  SdkPopoverDescription,
  SdkPopoverTitle,
  SdkPopoverTrigger,
  SdkTooltip,
  SdkTooltipContent,
  SdkTooltipTrigger,
} from "@workspace/ui/components/ui-controls";

export function Feedback(): ReactNode {
  return (
    <>
      <Section id="feedback" title="Feedback" note="Waiting, warning and failing.">
        <Block name="Alert" use="A message that belongs to the screen, not to one field.">
          <div className="flex max-w-md flex-col gap-3">
            <Alert>
              <AlertTitle>This date is disputed</AlertTitle>
              <AlertDescription>Two sources place the battle a year apart.</AlertDescription>
            </Alert>
            <Alert variant="destructive">
              <AlertTitle>The file could not be read</AlertTitle>
              <AlertDescription>
                Try a PDF with selectable text, or paste the passage.
              </AlertDescription>
            </Alert>
          </div>
        </Block>

        <Block
          name="Progress and Spinner"
          use="Progress when you know how far along it is. Spinner when you do not."
        >
          <Frame>
            <div className="w-full max-w-sm">
              <Progress aria-label="Days into the siege" value={43} />
            </div>
            <Row>
              <Spinner />
              <span className="text-sm text-muted-foreground">Reading the archive</span>
            </Row>
          </Frame>
        </Block>

        <Block name="Skeleton" use="The shape of content that is on its way.">
          <Frame>
            <div className="flex w-full max-w-sm flex-col gap-3">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </Frame>
        </Block>

        <Block name="Reveal" use="Content below the fold blurs in once, when it scrolls into view.">
          <Reveal>
            <div className="rounded-4xl bg-card surface-lit p-6 text-sm shadow-card">
              This panel was wrapped in Reveal.
            </div>
          </Reveal>
        </Block>
      </Section>

      <Section
        id="overlays"
        title="Overlays"
        note="Floating layers cast a deeper shadow so they read above cards."
      >
        <Block
          name="Dialog, Sheet, Tooltip"
          use="Dialog to confirm, Sheet for a side task, Tooltip to name a control."
        >
          <Frame>
            <Row>
              <Dialog>
                <DialogTrigger render={<Button variant="secondary" />}>Open dialog</DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Delete this event?</DialogTitle>
                    <DialogDescription>
                      It is stored only in this browser. You cannot get it back.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose render={<Button variant="ghost" />}>Keep it</DialogClose>
                    <DialogClose render={<Button variant="destructive" />}>Delete</DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Sheet>
                <SheetTrigger render={<Button variant="secondary" />}>Open sheet</SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Edit the event</SheetTitle>
                    <SheetDescription>Change the date, place, or sources.</SheetDescription>
                  </SheetHeader>
                </SheetContent>
              </Sheet>
              <Tooltip>
                <TooltipTrigger render={<Button variant="secondary" />}>
                  Hover for tooltip
                </TooltipTrigger>
                <TooltipContent>Dates use the Julian calendar</TooltipContent>
              </Tooltip>
            </Row>
          </Frame>
        </Block>

        <Block
          name="Rail and Popover"
          use="The floating navigation. History opens a popover beside it."
        >
          <Frame>
            <ChatRail
              chats={[
                {
                  id: "magellan",
                  href: "#overlays",
                  title: "Magellan",
                  question: "Which way did Magellan go?",
                  thumbnail: <MapPreview />,
                },
              ]}
              onNewChat={() => {}}
            />
          </Frame>
        </Block>

        <Block
          name="ui-controls overlays"
          use="Popover, menu and tooltip on glass or popover surfaces."
        >
          <Frame>
            <Row>
              <SdkPopover>
                <SdkPopoverTrigger>Open popover</SdkPopoverTrigger>
                <SdkPopoverContent>
                  <SdkPopoverTitle>Where this comes from</SdkPopoverTitle>
                  <SdkPopoverDescription>Herodotus, The Histories, 7.33.</SdkPopoverDescription>
                  <div className="mt-3 flex flex-col gap-3">
                    <SdkField invalid>
                      <SdkFieldLabel>Note</SdkFieldLabel>
                      <SdkInput placeholder="Add a note" />
                      <SdkFieldError match>A note cannot be empty.</SdkFieldError>
                    </SdkField>
                    <SdkPopoverClose>Close</SdkPopoverClose>
                  </div>
                </SdkPopoverContent>
              </SdkPopover>
              <SdkMenu>
                <SdkMenuTrigger size="sm" variant="outline">
                  Open menu
                </SdkMenuTrigger>
                <SdkMenuContent>
                  <SdkMenuItem>Rename</SdkMenuItem>
                  <SdkMenuItem>Copy link</SdkMenuItem>
                  <SdkMenuSeparator />
                  <SdkMenuItem>Delete</SdkMenuItem>
                </SdkMenuContent>
              </SdkMenu>
              <SdkTooltip>
                <SdkTooltipTrigger render={<SdkButton />}>Glass tooltip</SdkTooltipTrigger>
                <SdkTooltipContent>Copied to clipboard</SdkTooltipContent>
              </SdkTooltip>
            </Row>
          </Frame>
        </Block>
      </Section>

      <Section
        id="conversation"
        title="Conversation"
        note="Your turn is a raised bubble. Historica answers on the page, with no card around it."
      >
        <Block name="Message, Bubble, MessageScroller" use="A short thread.">
          <div className="h-80 rounded-4xl bg-card shadow-card">
            <MessageScrollerProvider>
              <MessageScroller>
                <MessageScrollerViewport>
                  <MessageScrollerContent docked>
                    <MessageScrollerItem>
                      <Message align="end">
                        <MessageContent>
                          <Bubble variant="secondary">
                            <BubbleContent>Why did Constantinople fall?</BubbleContent>
                          </Bubble>
                          <MessageFooter>Today</MessageFooter>
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                    <MessageScrollerItem>
                      <Message>
                        <MessageContent>
                          <Bubble variant="ghost">
                            <BubbleContent>
                              <div className="typeset typeset-chat">
                                <p>Three things decided it:</p>
                                <ul>
                                  <li>the size of the Ottoman army</li>
                                  <li>cannon large enough to break the walls</li>
                                  <li>help from the west that never came</li>
                                </ul>
                                <p>Pick one and I will show the sources.</p>
                              </div>
                            </BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
              </MessageScroller>
            </MessageScrollerProvider>
          </div>
        </Block>
      </Section>
    </>
  );
}
