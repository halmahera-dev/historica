"use client";

import type { ReactNode } from "react";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { Block, Frame, Row, Section } from "@/features/design-system/parts";
import { StateMatrix } from "@/features/design-system/state-matrix";

import { Button } from "@workspace/ui/components/button";
import { Composer } from "@workspace/ui/components/composer";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field";
import { Input } from "@workspace/ui/components/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
} from "@workspace/ui/components/input-group";
import { Label } from "@workspace/ui/components/label";
import { SearchCapsule } from "@workspace/ui/components/search-capsule";
import type { Selected } from "@workspace/ui/components/search-capsule";
import { Segmented, SegmentedItem } from "@workspace/ui/components/segmented";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Slider } from "@workspace/ui/components/slider";
import { Textarea } from "@workspace/ui/components/textarea";
import {
  SdkField,
  SdkFieldDescription,
  SdkFieldLabel,
  SdkInput,
  SdkNumberInput,
  SdkNumberInputControl,
  SdkNumberInputDecrement,
  SdkNumberInputGroup,
  SdkNumberInputIncrement,
  SdkSegmentedControl,
  SdkSegmentedIndicator,
  SdkSegmentedItem,
} from "@workspace/ui/components/ui-controls";

const eras = [
  { value: "ancient", label: "Ancient" },
  { value: "medieval", label: "Medieval" },
  { value: "modern", label: "Modern" },
];

function Search(): ReactNode {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Selected>({});

  if (!mounted) {
    return (
      <Button variant="secondary" size="sm" onClick={() => setMounted(true)}>
        Show it (it takes over Cmd+F while shown)
      </Button>
    );
  }

  return (
    <div className="w-full max-w-md">
      <SearchCapsule
        label="Search events"
        query={query}
        onQuery={setQuery}
        selected={selected}
        onSelect={setSelected}
        onClear={() => {
          setQuery("");
          setSelected({});
        }}
        facets={[
          {
            id: "status",
            label: "Status",
            options: [
              { value: "verified", label: "Verified", count: 4 },
              { value: "legend", label: "Legend", count: 2 },
              { value: "disputed", label: "Disputed", count: 1 },
            ],
          },
        ]}
      />
    </div>
  );
}

function ComposerExample(): ReactNode {
  const [value, setValue] = useState("");
  const [files, setFiles] = useState<readonly File[]>([]);

  return (
    <div className="w-full max-w-md">
      <Composer
        label="Example message"
        placeholder="Ask about an event"
        suggestions={["When did the siege begin?", "Who was Mehmed II?"]}
        value={value}
        onValueChange={setValue}
        files={files}
        onFilesChange={setFiles}
        onSubmit={() => {
          setValue("");
          setFiles([]);
        }}
      />
    </div>
  );
}

export function Inputs(): ReactNode {
  return (
    <Section
      id="inputs"
      title="Inputs"
      note="Fields are filled pills with no border. Focus is a rose ring, invalid is a red one."
    >
      <Block name="Field" use="A label, a control, and help or an error under it.">
        <Frame>
          <div className="w-full max-w-sm">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="ds-provider">Chronicler</FieldLabel>
                <Input id="ds-provider" placeholder="Herodotus" />
                <FieldDescription>The person who wrote the account.</FieldDescription>
              </Field>
              <Field data-invalid="true">
                <FieldLabel htmlFor="ds-date">Event date</FieldLabel>
                <Input id="ds-date" aria-invalid defaultValue="1453-02-31" />
                <FieldError>February has no 31st day. Check the date in your source.</FieldError>
              </Field>
              <Field disabled>
                <FieldLabel htmlFor="ds-reference">Archive reference</FieldLabel>
                <Input id="ds-reference" disabled defaultValue="MS-1453" />
              </Field>
            </FieldGroup>
          </div>
        </Frame>
      </Block>

      <Block name="Input states" use="Pinned side by side.">
        <Frame>
          <StateMatrix
            rows={["input"]}
            states={["default", "hover", "focus", "disabled", "invalid"]}
            render={(_, props) => (
              <Input aria-label="Example input" placeholder="you@example.com" {...props} />
            )}
          />
        </Frame>
      </Block>

      <Block name="Textarea" use="8px corners. Grows with its content.">
        <Frame>
          <div className="flex w-full max-w-sm flex-col gap-3">
            <Label htmlFor="ds-clause">Passage</Label>
            <Textarea id="ds-clause" placeholder="Paste the passage you are unsure about" />
            <Textarea
              density="compact"
              aria-label="Compact passage"
              placeholder="Compact density"
            />
          </div>
        </Frame>
      </Block>

      <Block
        name="InputGroup"
        use="default in forms, plain for the composer, frost when it floats over content."
      >
        <Frame>
          <div className="flex w-full max-w-md flex-col gap-3">
            <InputGroup>
              <InputGroupAddon>
                <HugeiconsIcon icon={Search01Icon} />
              </InputGroupAddon>
              <InputGroupInput aria-label="Default group" placeholder="Find an event" />
              <InputGroupAddon align="inline-end">
                <InputGroupButton>Clear</InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <InputGroup variant="plain">
              <InputGroupTextarea aria-label="Plain group" placeholder="Name an event" />
              <InputGroupAddon align="block-end">
                <InputGroupButton variant="default">Go</InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <InputGroup variant="frost">
              <InputGroupInput aria-label="Frost group" placeholder="Ask a follow-up" />
            </InputGroup>
          </div>
        </Frame>
      </Block>

      <Block
        name="Composer"
        use="The chat input. Enter sends, Shift+Enter adds a line. With suggestions it types them out while empty, and Tab takes one."
      >
        <Frame>
          <ComposerExample />
        </Frame>
      </Block>

      <Block
        name="Select"
        use="One choice from a list. Use Segmented when there are two to four short answers."
      >
        <Frame>
          <Select items={eras} placeholder="Which era?">
            <SelectTrigger aria-label="Which era?" className="w-60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {eras.map((era) => (
                  <SelectItem key={era.value} value={era.value}>
                    {era.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Frame>
      </Block>

      <Block name="Segmented" use="Two to four short answers, all visible at once.">
        <Frame>
          <Segmented defaultValue="yes" aria-label="Did this happen?">
            <SegmentedItem value="yes">Yes</SegmentedItem>
            <SegmentedItem value="no">No</SegmentedItem>
            <SegmentedItem value="unsure">Not sure</SegmentedItem>
          </Segmented>
        </Frame>
      </Block>

      <Block name="Slider" use="A number where the rough position matters.">
        <Frame>
          <div className="w-full max-w-sm">
            <Slider aria-label="Days into the siege" defaultValue={[6]} min={0} max={30} />
          </div>
        </Frame>
      </Block>

      <Block name="SearchCapsule" use="Search with facet filters for a list view.">
        <Frame>
          <Search />
        </Frame>
      </Block>

      <Block
        name="ui-controls"
        use="Square-cornered ui-sdk controls for dense tools. Prefer the pill components above."
      >
        <Frame>
          <div className="flex w-full max-w-sm flex-col gap-4">
            <SdkField>
              <SdkFieldLabel>Archive email</SdkFieldLabel>
              <SdkInput placeholder="archive@historica.example" />
              <SdkFieldDescription>Where corrections go.</SdkFieldDescription>
            </SdkField>
            <SdkNumberInput defaultValue={24}>
              <SdkNumberInputGroup>
                <SdkNumberInputDecrement aria-label="One year less">-</SdkNumberInputDecrement>
                <SdkNumberInputControl aria-label="Years" />
                <SdkNumberInputIncrement aria-label="One year more">+</SdkNumberInputIncrement>
              </SdkNumberInputGroup>
            </SdkNumberInput>
            <Row>
              <SdkSegmentedControl defaultValue="bce" aria-label="Calendar">
                <SdkSegmentedIndicator />
                <SdkSegmentedItem value="bce">BCE</SdkSegmentedItem>
                <SdkSegmentedItem value="ce">CE</SdkSegmentedItem>
              </SdkSegmentedControl>
            </Row>
          </div>
        </Frame>
      </Block>
    </Section>
  );
}
