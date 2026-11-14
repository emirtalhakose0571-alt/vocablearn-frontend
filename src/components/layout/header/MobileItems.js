"use client";

import React from "react";
import AccordionContainer from "@/components/shared/containers/AccordionContainer";
import MobileMenuItem from "./MobileItem";
import { useCurrentUser } from "@/hooks/useAuth";

const PUBLIC_ITEMS = [{ id: 1, name: "Ana Sayfa", path: "/" }];

const AUTHENTICATED_ONLY_ITEMS = [
  { id: 2, name: "Parçalar", path: "/passages" },
  { id: 4, name: "Bağlaçlar", path: "/conjunctions" },
  { id: 5, name: "Modals", path: "/modals" },
  { id: 6, name: "Quiz", path: "/quizzes" },
  { id: 7, name: "Konu Ağacı", path: "/topics" },
  { id: 3, name: "Panel", path: "/dashboard" },
];

const MobileMenuItems = () => {
  const { data: user } = useCurrentUser();
  const items = user ? [...PUBLIC_ITEMS, ...AUTHENTICATED_ONLY_ITEMS] : PUBLIC_ITEMS;

  return (
    <div className="pt-8 pb-6 border-b border-borderColor dark:border-borderColor-dark">
      <AccordionContainer>
        {items.map((item) => (
          <MobileMenuItem key={item.id} item={item} />
        ))}
      </AccordionContainer>
    </div>
  );
};

export default MobileMenuItems;
