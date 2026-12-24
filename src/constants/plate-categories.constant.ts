export const PLATE_CATEGORIES = {
	// Single-letter — regular plates
	A: 'Automóvil',
	B: 'Automóvil interurbano público',
	C: 'Automóvil turístico',
	D: 'Autobús público urbano',
	F: 'Remolque',
	G: 'Jeep',
	H: 'Ambulancia',
	I: 'Autobús privado',
	J: 'Montacargas',
	K: 'Motocicleta',
	L: 'Carga',
	M: 'Carro fúnebre',
	P: 'Autobús turístico',
	R: 'Autobús público interurbano',
	S: 'Volteo',
	T: 'Automóvil público urbano',
	U: 'Máquinas pesadas',
	X: 'Exhibición',
	Z: 'Exonerada',
	// Two-letter — series added when single-letter A ran out
	AA: 'Automóvil',
	AB: 'Automóvil',
	// Two-letter — military / police
	OE: 'Ejército Nacional',
	OF: 'Fuerza Aérea',
	OM: 'Marina de Guerra',
	OP: 'Policía Nacional',
	// Two-letter — exoneradas estatales (norma No. 14-2011 DGII)
	EA: 'Exonerada estatal (automóvil)',
	ED: 'Exonerada estatal (Ayuntamiento del Distrito Nacional)',
	EG: 'Exonerada estatal (jeep)',
	EI: 'Exonerada estatal (autobús)',
	EL: 'Exonerada estatal (carga)',
	EM: 'Exonerada estatal (ayuntamientos municipales)',
	// Two-letter — diplomatic / consular / international
	OI: 'Organismo internacional',
	VC: 'Consular',
	WD: 'Diplomática',
	// Two-letter — exoneradas
	EX: 'Exonerada',
	NZ: 'Exonerada',
	YX: 'Exonerada',
	// Two-letter — other
	DD: 'Traslado',
	PP: 'Provisional',
} as const

export type PlateCategoryCode = keyof typeof PLATE_CATEGORIES
