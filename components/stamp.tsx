"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { TYPE_DETAILS } from "@/lib/type-details";
import type { CardType } from "@/lib/types";

function formatDate(date: string, timeZone?: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  });
}

const neverChanges = () => () => {};

export function Stamp({
  type,
  doneAt,
  isNew,
}: {
  type: CardType;
  doneAt: string;
  isNew: boolean;
}) {
  // The server doesn't know the person's time zone. It draws the UTC date, and
  // the browser corrects it.
  const date = useSyncExternalStore(
    neverChanges,
    () => formatDate(doneAt),
    () => formatDate(doneAt, "UTC"),
  );
  const details = TYPE_DETAILS[type];

  return (
    <div className={`stamp ${isNew ? "stamp-press" : ""} ${details.strip}`}>
      <p className="font-display text-lg leading-none font-medium italic">{details.name}</p>
      <div className="flex w-full grow items-center justify-center bg-paper">
        <Image
          src={`/${type}.png`}
          alt=""
          width={80}
          height={80}
          className="h-18 w-auto object-contain"
        />
      </div>
      <time dateTime={doneAt} className="leading-none">
        {date}
      </time>
    </div>
  );
}
