import { getTemplateComponent } from "../templates";
import { MagazineDesignProvider, getDesign } from "../magazine/design";

const none = {};

export default function TemplatePage({ templateId, page, data }) {
  const id = /^\d+$/.test(String(templateId)) ? Number(templateId) : templateId;
  const Template = getTemplateComponent(id);
  const styles = data.textStyles || none;
  return (
    <MagazineDesignProvider value={getDesign(styles)}>
      <Template
        templateId={id} photos={data.photos || none} textValues={data.textValues || none} textStyles={styles}
        editable={false} printMode initialPage={page} onPageChange={() => {}} bgOpacityOverride={0.15} showNfcPage={data.nfc !== false}
      />
    </MagazineDesignProvider>
  );
}
