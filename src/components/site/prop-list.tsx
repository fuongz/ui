import { cn } from "cn";
import { Fragment } from "react";
import { type ExportDoc, type PropDoc, t } from "#/content/en";
import { Frame, FrameHeader, FramePanel } from "#/registry/ui/frame";

const text = t.item.prop;

// Four columns where the list is wide, one under another where it is not.
const columns =
  "@min-[40rem]:grid @min-[40rem]:grid-cols-[8.5rem_minmax(0,11.5rem)_minmax(0,6rem)_minmax(0,1fr)] @min-[40rem]:gap-x-4";
// Read at every width, seen only where there are no column names.
const label = "font-sans text-xs text-muted-foreground @min-[40rem]:sr-only";

// A definition list, not a table: it reads name, type, default, description at
// any width.
export function PropList({ docs }: { docs: ExportDoc[] }) {
  return (
    <div className="@container space-y-8">
      {docs.map(({ name, about, note, inherits, props }) => (
        <div key={name} className="space-y-2">
          <h3 className="code-name font-mono text-sm font-medium wrap-anywhere">
            {name}
          </h3>
          {about && <p className="text-sm text-pretty">{about}</p>}
          {note && <p className="text-sm text-pretty">{note}</p>}
          {props.length > 0 && (
            <Frame>
              {/* For the eye: each value below carries its own label. */}
              <FrameHeader
                aria-hidden="true"
                className={cn(
                  "hidden px-3 text-xs text-muted-foreground",
                  columns,
                )}
              >
                <span>{text.name}</span>
                <span>{text.type}</span>
                <span>{text.default}</span>
                <span>{text.description}</span>
              </FrameHeader>
              <FramePanel render={<dl />} className="divide-y p-0">
                {props.map((prop) => (
                  <Prop key={prop.name} {...prop} />
                ))}
              </FramePanel>
            </Frame>
          )}
          {inherits && (
            <p className="text-sm text-pretty text-muted-foreground">
              {inherits}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function Prop({ name, type, default: value, required, about }: PropDoc) {
  return (
    <div className={cn("flex flex-col gap-1.5 p-3 text-sm", columns)}>
      <dt className="min-w-0 font-mono wrap-anywhere @min-[40rem]:text-xs @min-[40rem]:leading-5">
        {/* A name too long for its column breaks before a capital. */}
        {name.split(/(?=[A-Z])/).map((part, index) => (
          <Fragment key={part}>
            {index > 0 && <wbr />}
            {part}
          </Fragment>
        ))}
        {required && (
          <span className="block font-sans text-xs text-muted-foreground">
            {text.required}
          </span>
        )}
      </dt>
      <dd className="min-w-0 font-mono text-xs leading-5 wrap-anywhere text-muted-foreground">
        <span className={label}>{text.type}: </span>
        {type}
      </dd>
      {/* With no default, the dash is only there to fill its column. */}
      <dd
        className={cn(
          "min-w-0 font-mono text-xs leading-5 wrap-anywhere",
          !value && "hidden @min-[40rem]:block",
        )}
      >
        <span className={label}>{text.default}: </span>
        {value ?? (
          <>
            <span aria-hidden="true">–</span>
            <span className="sr-only">{text.none}</span>
          </>
        )}
      </dd>
      <dd className="min-w-0 text-pretty">
        <span className={label}>{text.description}: </span>
        {about}
      </dd>
    </div>
  );
}
