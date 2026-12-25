import MagazineTemplate from "../components/MagazineTemplate";

const none = {};

export default function TemplatePage({ templateId, page, data }) {
  return (
    <MagazineTemplate
      templateId={templateId} page={page} photos={data.photos || none} textValues={data.textValues || none} textStyles={data.textStyles || none}
      nfc={data.nfc !== false} bgOpacityOverride={0.15}
    />
  );
}
