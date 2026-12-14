"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { MENU_ITEMS } from "@/lib/menu";
import { useAppState } from "@/context/app-state";

export function NavDrawer() {
  const t = useTranslations("NavDrawer");
  const tm = useTranslations("Menu");
  const th = useTranslations("Header");
  const [open, setOpen] = useState(false);
  const { session, signOut } = useAppState();

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="left">
      <DrawerTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="font-sans md:hidden"
            aria-label={t("open")}
          >
            <Menu className="size-4" />
          </Button>
        }
      />
      <DrawerContent className="font-sans sm:max-w-xs">
        <DrawerHeader>
          <DrawerTitle>{t("title")}</DrawerTitle>
        </DrawerHeader>
        <nav className="flex flex-col gap-1 px-4">
          {MENU_ITEMS.map((item) => (
            <DrawerClose
              key={item.key}
              nativeButton={false}
              render={
                <Link
                  href={item.href}
                  className="font-display rounded-md px-2 py-3 text-lg font-bold tracking-wide uppercase hover:bg-accent"
                >
                  {tm(item.key)}
                </Link>
              }
            />
          ))}
        </nav>
        <div className="mt-4 flex flex-col gap-2 border-t border-border p-4">
          {session ? (
            <>
              <Button
                type="button"
                variant="outline"
                className="font-display text-base font-bold tracking-wide uppercase"
                onClick={() => {
                  setOpen(false);
                  signOut();
                }}
              >
                {th("signOut")}
              </Button>
            </>
          ) : (
            <>
              <DrawerClose
                nativeButton={false}
                render={
                  <Link
                    href="/signup"
                    className="rounded-lg border border-blue bg-blue px-4 py-2 text-center font-display text-base font-bold uppercase tracking-wide text-primary-foreground"
                  >
                    {th("signup")}
                  </Link>
                }
              />
            </>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
