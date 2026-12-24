import Translate from '@docusaurus/Translate'
import Heading from '@theme/Heading'
import type { ReactNode } from 'react'

function Feature({ title, children }: { title: ReactNode; children: ReactNode }) {
	return (
		<div className="col col--4 text--center padding--md">
			<Heading as="h2">{title}</Heading>
			<p>{children}</p>
		</div>
	)
}

export default function HomepageFeatures(): ReactNode {
	return (
		<section className="container padding-vert--lg">
			<div className="row">
				<Feature title={<Translate id="homepage.validators.title">Validators</Translate>}>
					<Translate id="homepage.validators.description">
						Validate Dominican cédulas, RNCs, NCFs, phone numbers, and license plates using official
						check-digit algorithms and DGII data.
					</Translate>
				</Feature>
				<Feature title={<Translate id="homepage.formatters.title">Formatters & Masks</Translate>}>
					<Translate id="homepage.formatters.description">
						Format identifiers with or without dashes, display Dominican Peso amounts, and redact
						sensitive digits from cédulas, RNCs, and phone numbers.
					</Translate>
				</Feature>
				<Feature title={<Translate id="homepage.helpers.title">Parsers & Helpers</Translate>}>
					<Translate id="homepage.helpers.description">
						Parse identifiers into structured objects, convert amounts to Spanish words, and
						calculate ITBIS, TSS, and ISR.
					</Translate>
				</Feature>
			</div>
		</section>
	)
}
