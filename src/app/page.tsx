import { Darker_Grotesque } from "next/font/google";
import Image from "next/image";
import { connection } from "next/server";
import { AuditWorkspace } from "@/components/audit-workspace";

const darkerGrotesque = Darker_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});


export default async function HomePage() {
  await connection();
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-20">
      <div className="flex w-full max-w-4xl flex-col items-center gap-8 text-center">
        <div className="flex flex-col items-center">
          <Image
            src="/logo.png"
            alt="SiteSense logo"
            width={96}
            height={96}
            loading="eager"
            className="h-20 w-20 object-contain mix-blend-screen sm:h-24 sm:w-24"
          />
          <h1
            className={`${darkerGrotesque.className} mt-2 text-6xl font-medium leading-none tracking-tight text-white drop-shadow-sm sm:text-7xl`}
          >
            SiteSense
          </h1>
          <p className="mt-2 text-sm font-medium tracking-wide text-white/85 drop-shadow-sm">
            Enter URL to begin audit
          </p>
        </div>
        <AuditWorkspace />
      </div>
    </main>
  );
}
