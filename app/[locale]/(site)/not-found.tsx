import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import PageContainer from '@/components/PageContainer'
import SectionKicker from '@/components/SectionKicker'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  const t = useTranslations('notFound')

  return (
    <section className="bg-smoke">
      <PageContainer className="flex flex-col items-start gap-6 py-16 lg:py-28">
        <SectionKicker label={t('code')} />
        <h1 className="font-display text-[48px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[64px] xl:text-[96px]">
          {t('headline')}
        </h1>
        <p className="type-body max-w-[500px] text-grey">{t('message')}</p>
        <div className="flex flex-wrap items-start gap-[14px]">
          <Button asChild>
            <Link href="/">{t('homeLabel')}</Link>
          </Button>
          <Button asChild variant="secondary" className="border-transparent hover:bg-smoke">
            <Link href="/blog">{t('blogLabel')}</Link>
          </Button>
        </div>
      </PageContainer>
    </section>
  )
}
