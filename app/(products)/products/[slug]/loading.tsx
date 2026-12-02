import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex-1 w-full px-4 md:px-10 py-6">
      <Skeleton className="h-4 w-64 mb-6" />
      <div className="grid gap-8 md:grid-cols-2 max-w-6xl mx-auto">
        <Skeleton className="w-full aspect-4/3" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-10 w-48" />
        </div>
      </div>
    </div>
  );
}
