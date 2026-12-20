import { Suspense } from "react";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import ListBody from "../list-page";

export const metadata = { title: "Classes" };

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="editor">
        {(me) => (
          <ListBody
            me={me}
            title="Classes"
            intro="Ongoing Triveni Vidya classes. They show in the classes strip on the home page and on the Learn page, where the label becomes a filter."
            kinds={[{ kind: "class", heading: "Classes", add: "Add a class" }]}
          />
        )}
      </Gate>
    </Suspense>
  );
}
