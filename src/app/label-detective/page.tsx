import { ScrollPage } from '@/components/site/scrollcraft/ScrollPage';
import { LabelDetective } from '@/components/label-detective/LabelDetective';
import { pageMetadata } from '@/lib/site/metadata';
import './label-detective.css';

export const metadata = pageMetadata(
  'Label Detective',
  '/label-detective',
  'A short case file for reading a supplement label: the form, the amount per serving, the warning, and the testing line.',
  'home',
);

export default function LabelDetectivePage() {
  return (
    <ScrollPage name="label-detective" className="ld-main">
      <LabelDetective />
    </ScrollPage>
  );
}
