import createNextIntlPlugin from 'next-intl/plugin'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  transpilePackages: ['craft-ds'],
}

const withNextIntl = createNextIntlPlugin()

export default withNextIntl(nextConfig)
