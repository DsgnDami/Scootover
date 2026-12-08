import Image from "next/image";
import { DotGrid, dotRows } from "./dot-grid";
import { CloseX } from "./modal";

/** Party popper on its dot grid, with an optional close button: the top of success dialogs. */
export function PartyHeader({ onClose }: { onClose?: () => void }) {
  return (
    <div className="flex items-start justify-between">
      <span className="relative h-[95px] w-[93px]">
        <DotGrid rows={dotRows("/dashboard/dot-row-light.svg")} rowWidth={100} rowHeight={9} className="inset-0 rounded-xl" />
        <Image src="/dashboard/party-popper.svg" alt="" width={52} height={52} className="absolute top-[21px] left-5" />
      </span>
      {onClose && <CloseX onClick={onClose} />}
    </div>
  );
}
