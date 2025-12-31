import { getTranslations } from "next-intl/server";

import { PageDescription } from "../../components/common/page-description";

export default async function RequestorPartnershipDashboard() {
  const t = await getTranslations('dashboard.overview.requestor')

  return (
    <PageDescription
      title={t('title')}
      description={t('description')}
    >
      <div>
        Lorem ipsum dolor sit amet consectetur, adipisicing elit. Ipsa aut a
        maiores saepe doloremque quis, deleniti eum facere excepturi culpa,
        voluptatum tempora fugit et blanditiis? Saepe laborum sed voluptate
        impedit.
      </div>
    </PageDescription>
  );
}
