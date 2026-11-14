"use client";

import Link from "next/link";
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

const NavItems = () => {
  const { data: user } = useCurrentUser();
  const navItems = user ? [...PUBLIC_ITEMS, ...AUTHENTICATED_ONLY_ITEMS] : PUBLIC_ITEMS;

  return (
    <div className="hidden lg:block lg:col-start-3 lg:col-span-7">
      <ul className="nav-list flex justify-center">
        {navItems.map((navItem) => (
          <li key={navItem.id} className="nav-item">
            <Link
              href={navItem.path}
              className="px-5 lg:px-10px 2xl:px-15px 3xl:px-5 py-10 lg:py-5 2xl:py-30px 3xl:py-10 leading-sm 2xl:leading-lg text-base lg:text-sm 2xl:text-base font-semibold block hover:text-primaryColor dark:text-whiteColor"
            >
              {navItem.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NavItems;
