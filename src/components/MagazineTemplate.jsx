import { useMemo } from "react";
import { getDesign, MagazineDesignProvider } from "../magazine/design";
import { resolveTemplate } from "../magazine/mix";
import { printableDesign, showsScanPage } from "../magazine/scan";

// One page of a customer's magazine, with their design applied. Works for a
// single template and for a mix of several.
export default function MagazineTemplate({ templateId, page = 0, photos = {}, textValues = {}, textStyles = {}, nfc = true, editable = false, ...rest }) {
  const saved = useMemo(() => getDesign(textStyles), [textStyles]);
  const Template = resolveTemplate(templateId, saved);
  const design = useMemo(
    () => (editable ? saved : printableDesign(Template, saved, nfc, textValues)),
    [editable, saved, Template, nfc, textValues]
  );
  return (
    <MagazineDesignProvider value={design}>
      <Template
        onPageChange={() => {}} {...rest}
        photos={photos} textValues={textValues} textStyles={textStyles} editable={editable} printMode={!editable}
        initialPage={page} showNfcPage={showsScanPage(design, nfc)}
      />
    </MagazineDesignProvider>
  );
}
