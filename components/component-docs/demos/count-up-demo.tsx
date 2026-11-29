import { CountUp } from "@/registry/jiaweing/count-up/count-up";

export default function CountUpDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-3 gap-6 text-center">
      <div>
        <CountUp className="font-semibold text-4xl" suffix="+" to={4200} />
        <p className="mt-1 text-muted-foreground text-xs">Downloads</p>
      </div>
      <div>
        <CountUp
          className="font-semibold text-4xl"
          decimals={1}
          duration={2200}
          to={4.9}
        />
        <p className="mt-1 text-muted-foreground text-xs">Rating</p>
      </div>
      <div>
        <CountUp className="font-semibold text-4xl" prefix="$" to={128} />
        <p className="mt-1 text-muted-foreground text-xs">Saved</p>
      </div>
    </div>
  );
}
