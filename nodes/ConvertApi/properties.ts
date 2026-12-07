import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

type Operation =
	| 'convert'
	| 'convertToPdf'
	| 'compress'
	| 'convertToExcel'
	| 'convertToWord'
	| 'deletePages'
	| 'flatten'
	| 'merge'
	| 'ocr'
	| 'protect'
	| 'rotate'
	| 'split'
	| 'unprotect'
	| 'watermarkImage'
	| 'watermarkText';

const OCR_LANGUAGES: INodePropertyOptions[] = [
	{ name: 'Arabic', value: 'ar' },
	{ name: 'Catalan', value: 'ca' },
	{ name: 'Chinese (Simplified)', value: 'zh-Hans' },
	{ name: 'Chinese (Traditional)', value: 'zh-Hant' },
	{ name: 'Danish', value: 'da' },
	{ name: 'Dutch', value: 'nl' },
	{ name: 'English', value: 'en' },
	{ name: 'Finnish', value: 'fi' },
	{ name: 'French', value: 'fr' },
	{ name: 'German', value: 'de' },
	{ name: 'Greek', value: 'el' },
	{ name: 'Hebrew', value: 'he' },
	{ name: 'Italian', value: 'it' },
	{ name: 'Japanese', value: 'ja' },
	{ name: 'Korean', value: 'ko' },
	{ name: 'Lithuanian', value: 'lt' },
	{ name: 'Norwegian', value: 'no' },
	{ name: 'Polish', value: 'pl' },
	{ name: 'Portuguese', value: 'pt' },
	{ name: 'Romanian', value: 'ro' },
	{ name: 'Russian', value: 'ru' },
	{ name: 'Slovenian', value: 'sl' },
	{ name: 'Spanish', value: 'es' },
	{ name: 'Swedish', value: 'sv' },
	{ name: 'Thai', value: 'th' },
	{ name: 'Turkish', value: 'tr' },
	{ name: 'Ukrainian', value: 'uk' },
];

function show(resource: 'file' | 'pdf', operations: Operation[]) {
	return { show: { resource: [resource], operation: operations } };
}

const pageRange: INodeProperties = {
	displayName: 'Page Range',
	name: 'pageRange',
	type: 'string',
	default: '',
	placeholder: 'e.g. 1-3,5',
	description: 'The pages to process. Leave empty for all pages.',
};

const password: INodeProperties = {
	displayName: 'Password',
	name: 'password',
	type: 'string',
	typeOptions: { password: true },
	default: '',
	description: 'The password that opens a protected input file',
};

const horizontalAlignment: INodeProperties = {
	displayName: 'Horizontal Alignment',
	name: 'horizontalAlignment',
	type: 'options',
	options: [
		{ name: 'Center', value: 'center' },
		{ name: 'Left', value: 'left' },
		{ name: 'Right', value: 'right' },
	],
	default: 'center',
	description: 'Where to place the watermark across the page',
};

const verticalAlignment: INodeProperties = {
	displayName: 'Vertical Alignment',
	name: 'verticalAlignment',
	type: 'options',
	options: [
		{ name: 'Bottom', value: 'bottom' },
		{ name: 'Center', value: 'center' },
		{ name: 'Top', value: 'top' },
	],
	default: 'center',
	description: 'Where to place the watermark down the page',
};

const opacity: INodeProperties = {
	displayName: 'Opacity (%)',
	name: 'opacity',
	type: 'number',
	typeOptions: { minValue: 0, maxValue: 100 },
	default: 100,
	description: 'How opaque the watermark is, from 0 (invisible) to 100 (solid)',
};

const inputFormat: INodeProperties = {
	displayName: 'Input Format',
	name: 'inputFormat',
	type: 'string',
	default: '',
	placeholder: 'e.g. docx',
	description:
		"The format of the input file. Leave empty to use the file's extension or MIME type.",
};

/** Options every operation has, listed after the operation's own options. */
const commonOptions: INodeProperties[] = [
	{
		displayName: 'Conversion Parameters',
		name: 'conversionParameters',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Parameter',
		default: {},
		description:
			'More ConvertAPI parameters for this conversion. Each converter lists its parameters at https://www.convertapi.com/api.',
		options: [
			{
				displayName: 'Parameter',
				name: 'parameter',
				values: [
					{
						displayName: 'Name',
						name: 'name',
						type: 'string',
						default: '',
						placeholder: 'e.g. PageSize',
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						placeholder: 'e.g. a4',
					},
				],
			},
		],
	},
	{
		displayName: 'Output File Name',
		name: 'outputFileName',
		type: 'string',
		default: '',
		placeholder: 'e.g. invoice',
		description:
			'The name of the output file, without the extension. Leave empty to use the input file name.',
	},
	{
		displayName: 'Put Output File in Field',
		name: 'binaryPropertyOutput',
		type: 'string',
		default: 'data',
		description: 'The name of the output binary field to put the file in',
	},
	{
		displayName: 'Timeout (Seconds)',
		name: 'timeout',
		type: 'number',
		typeOptions: { minValue: 10, maxValue: 1200 },
		default: 900,
		description: 'How long ConvertAPI may work on the file before it stops',
	},
];

function optionsCollection(
	resource: 'file' | 'pdf',
	operation: Operation,
	own: INodeProperties[],
): INodeProperties {
	return {
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(resource, [operation]),
		options: [...own, ...commonOptions],
	};
}

export const properties: INodeProperties[] = [
	{
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'File', value: 'file' },
			{ name: 'PDF', value: 'pdf' },
		],
		default: 'file',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['file'] } },
		options: [
			{
				name: 'Convert',
				value: 'convert',
				description: 'Convert a file to another format, for example DOCX to PDF or PDF to JPG',
				action: 'Convert file',
			},
			{
				name: 'Convert to PDF',
				value: 'convertToPdf',
				description: 'Turn a Word, Excel, PowerPoint, HTML, image or other file into a PDF',
				action: 'Convert file to PDF',
			},
		],
		default: 'convert',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['pdf'] } },
		options: [
			{
				name: 'Add Image Watermark',
				value: 'watermarkImage',
				description: 'Stamp an image (PNG, JPG or TIFF) as a watermark onto the pages of a PDF',
				action: 'Add image watermark to PDF',
			},
			{
				name: 'Add Text Watermark',
				value: 'watermarkText',
				description: 'Stamp a text watermark onto the pages of a PDF',
				action: 'Add text watermark to PDF',
			},
			{
				name: 'Compress',
				value: 'compress',
				description: 'Make a PDF smaller by optimizing its images and fonts',
				action: 'Compress PDF',
			},
			{
				name: 'Convert to Excel',
				value: 'convertToExcel',
				description: 'Extract the tables in a PDF into an Excel workbook (XLSX)',
				action: 'Convert PDF to XLSX',
			},
			{
				name: 'Convert to Word',
				value: 'convertToWord',
				description: 'Turn a PDF into an editable Word document (DOCX)',
				action: 'Convert PDF to DOCX',
			},
			{
				name: 'Delete Pages',
				value: 'deletePages',
				description: 'Remove pages, or blank pages, from a PDF',
				action: 'Delete pages from PDF',
			},
			{
				name: 'Flatten',
				value: 'flatten',
				description: 'Flatten form fields and annotations to make a PDF read-only',
				action: 'Flatten PDF',
			},
			{
				name: 'Merge',
				value: 'merge',
				description: 'Combine several PDFs into one PDF',
				action: 'Merge PDF files',
			},
			{
				name: 'OCR',
				value: 'ocr',
				description: 'Make a scanned PDF searchable, or get its text as a TXT file',
				action: 'OCR PDF',
			},
			{
				name: 'Protect',
				value: 'protect',
				description: 'Encrypt a PDF with a password and set permissions',
				action: 'Protect PDF',
			},
			{
				name: 'Rotate',
				value: 'rotate',
				description: 'Rotate the pages of a PDF, or auto-correct their orientation',
				action: 'Rotate PDF',
			},
			{
				name: 'Split',
				value: 'split',
				description: 'Split a PDF into several files by pages, ranges, text or bookmarks',
				action: 'Split PDF',
			},
			{
				name: 'Unprotect',
				value: 'unprotect',
				description: 'Remove the password and restrictions from a protected PDF',
				action: 'Unprotect PDF',
			},
		],
		default: 'convertToWord',
	},

	// Merge
	{
		displayName: 'Merge Mode',
		name: 'mergeMode',
		type: 'options',
		options: [
			{
				name: 'All Items Into One PDF',
				value: 'allItems',
				description: 'Merge the PDFs of every input item, in order, into a single PDF',
			},
			{
				name: 'Each Item Into Its Own PDF',
				value: 'eachItem',
				description: 'Merge the PDFs within each input item, giving one PDF per item',
			},
		],
		default: 'allItems',
		displayOptions: show('pdf', ['merge']),
	},
	{
		displayName: 'Input Binary Fields',
		name: 'binaryPropertyNames',
		type: 'string',
		default: 'data',
		required: true,
		placeholder: 'e.g. data, attachment_0',
		hint: 'The names of the input binary fields with the PDFs, separated by commas',
		description:
			'PDFs are merged in the order of the items and, within an item, in the order of these fields. Items without a listed field are skipped.',
		displayOptions: show('pdf', ['merge']),
	},

	// Every operation except Merge reads one file
	{
		displayName: 'Input Binary Field',
		name: 'binaryPropertyName',
		type: 'string',
		default: 'data',
		required: true,
		placeholder: 'e.g. data',
		hint: 'The name of the input binary field containing the file to process',
		displayOptions: { hide: { operation: ['merge'] } },
	},

	// File > Convert
	{
		displayName: 'Output Format',
		name: 'outputFormat',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. pdf',
		description:
			'The format to convert to, as a file extension such as pdf, docx, xlsx, jpg, png or txt. See all supported conversions at https://www.convertapi.com/api.',
		displayOptions: show('file', ['convert']),
	},
	optionsCollection('file', 'convert', [inputFormat]),

	// File > Convert to PDF
	optionsCollection('file', 'convertToPdf', [
		inputFormat,
		pageRange,
		password,
		{
			displayName: 'PDF/A',
			name: 'pdfa',
			type: 'boolean',
			default: false,
			description:
				'Whether to create a PDF/A file for long-term archiving. Word, Excel and PowerPoint (OOXML), RTF, TXT, images and emails become PDF/A-3a directly; other formats take a second conversion to PDF/A-2b.',
		},
	]),

	// PDF > Compress
	{
		displayName: 'Preset',
		name: 'preset',
		type: 'options',
		options: [
			{
				name: 'Archive',
				value: 'archive',
				description: 'Strong compression for files you keep but rarely print',
			},
			{
				name: 'Ebook',
				value: 'ebook',
				description: 'Good image quality on screens and tablets',
			},
			{
				name: 'Lossless',
				value: 'lossless',
				description: 'A smaller file with no loss of image quality',
			},
			{
				name: 'Printer',
				value: 'printer',
				description: 'High image quality for printing',
			},
			{
				name: 'Text',
				value: 'text',
				description: 'The smallest file, for documents that are mostly text',
			},
			{
				name: 'Web',
				value: 'web',
				description: 'Balanced size and image quality for sharing online',
			},
		],
		default: 'web',
		description: 'How strongly to compress the PDF',
		displayOptions: show('pdf', ['compress']),
	},
	optionsCollection('pdf', 'compress', [password]),

	// PDF > Convert to Excel
	optionsCollection('pdf', 'convertToExcel', [
		pageRange,
		password,
		{
			displayName: 'Single Sheet',
			name: 'singleSheet',
			type: 'boolean',
			default: false,
			description: 'Whether to put all tables on one worksheet instead of one sheet per page',
		},
	]),

	// PDF > Convert to Word
	optionsCollection('pdf', 'convertToWord', [pageRange, password]),

	// PDF > Merge
	optionsCollection('pdf', 'merge', [
		{
			displayName: 'Bookmarks',
			name: 'bookmarks',
			type: 'options',
			options: [
				{ name: 'None', value: 'disabled' },
				{ name: 'File Name', value: 'filename' },
				{ name: 'PDF Title', value: 'title' },
			],
			default: 'disabled',
			description: 'Whether to add a top-level bookmark for each merged file, and how to name it',
		},
		password,
	]),

	// PDF > OCR
	{
		displayName: 'Language',
		name: 'language',
		type: 'options',
		options: OCR_LANGUAGES,
		default: 'en',
		description: 'The language of the text in the document',
		displayOptions: show('pdf', ['ocr']),
	},
	{
		displayName: 'Output',
		name: 'outputType',
		type: 'options',
		options: [
			{
				name: 'Searchable PDF',
				value: 'pdf',
				description: 'The PDF with a text layer added',
			},
			{
				name: 'Text File',
				value: 'txt',
				description: 'The recognized text as a TXT file',
			},
		],
		default: 'pdf',
		displayOptions: show('pdf', ['ocr']),
	},
	optionsCollection('pdf', 'ocr', [
		pageRange,
		password,
		{
			displayName: 'Recognition Quality',
			name: 'quality',
			type: 'options',
			options: [
				{
					name: 'Fast',
					value: 'fast',
					description: 'Good for clean scans',
				},
				{
					name: 'Enhanced',
					value: 'enhanced',
					description: 'Better for poor scans, photos, small print and handwriting, but slower',
				},
			],
			default: 'fast',
		},
	]),

	// PDF > Split
	{
		displayName: 'Split Mode',
		name: 'splitMode',
		type: 'options',
		options: [
			{ name: 'Bookmark', value: 'bookmark', description: 'Start a new file at each top-level bookmark' },
			{
				name: 'Page Count',
				value: 'pagecount',
				description: 'Cut into chunks of N pages (Split Value), or one file per page if empty',
			},
			{
				name: 'Ranges',
				value: 'ranges',
				description: 'One file per page or range listed in Split Value, e.g. 1-3,5,7-9',
			},
			{
				name: 'Single Pages',
				value: 'singlepages',
				description: 'One single-page file for each page listed in Split Value, e.g. 1-2,5',
			},
			{
				name: 'Text (Regex)',
				value: 'text',
				description: 'Start a new file at each page whose text matches the Split Value regular expression',
			},
		],
		default: 'ranges',
		description: 'How the document is split',
		displayOptions: show('pdf', ['split']),
	},
	{
		displayName: 'Split Value',
		name: 'splitValue',
		type: 'string',
		default: '',
		placeholder: 'e.g. 1-3,5,7-9',
		description: 'The argument for the chosen Split Mode (a page count, a range list or a regular expression)',
		displayOptions: {
			show: { resource: ['pdf'], operation: ['split'], splitMode: ['pagecount', 'ranges', 'singlepages', 'text'] },
		},
	},
	optionsCollection('pdf', 'split', [
		password,
		{
			displayName: 'Merge Output',
			name: 'mergeOutput',
			type: 'boolean',
			default: false,
			description: 'Whether to merge all produced parts back into a single PDF instead of returning one file per part',
		},
	]),

	// PDF > Rotate
	{
		displayName: 'Rotation',
		name: 'rotation',
		type: 'options',
		options: [
			{ name: 'Auto (Detect and Correct)', value: 'auto' },
			{ name: 'Clockwise 90°', value: '90' },
			{ name: 'Counterclockwise 90°', value: '270' },
			{ name: 'Upside Down 180°', value: '180' },
		],
		default: '90',
		description: 'How to rotate the pages',
		displayOptions: show('pdf', ['rotate']),
	},
	optionsCollection('pdf', 'rotate', [pageRange, password]),

	// PDF > Delete Pages
	{
		displayName: 'Pages',
		name: 'deletePageRange',
		type: 'string',
		default: '',
		placeholder: 'e.g. 1,3-5,10',
		description: 'The pages to delete. Leave empty to only delete blank pages (turn that on in the options).',
		displayOptions: show('pdf', ['deletePages']),
	},
	optionsCollection('pdf', 'deletePages', [
		password,
		{
			displayName: 'Delete Blank Pages',
			name: 'deleteBlankPages',
			type: 'boolean',
			default: false,
			description: 'Whether to also detect and delete blank pages automatically',
		},
	]),

	// PDF > Flatten
	optionsCollection('pdf', 'flatten', [
		password,
		{
			displayName: 'Flatten Form Controls',
			name: 'flattenControls',
			type: 'boolean',
			default: true,
			description: 'Whether to turn form controls (text fields, checkboxes, dropdowns) into static content',
		},
		{
			displayName: 'Flatten Widget Annotations',
			name: 'flattenWidgets',
			type: 'boolean',
			default: true,
			description: 'Whether to turn widget annotations (buttons, list boxes, signature fields) into static content',
		},
		{
			displayName: 'Flatten Text to Paths',
			name: 'flattenText',
			type: 'boolean',
			default: true,
			description: 'Whether to turn text into vector paths so it cannot be selected, copied or extracted',
		},
	]),

	// PDF > Protect
	{
		displayName: 'User Password',
		name: 'userPassword',
		type: 'string',
		typeOptions: { password: true },
		default: '',
		description: 'The password a reader must enter to open the PDF. Leave empty to only restrict permissions.',
		displayOptions: show('pdf', ['protect']),
	},
	{
		displayName: 'Owner Password',
		name: 'ownerPassword',
		type: 'string',
		typeOptions: { password: true },
		default: '',
		description:
			'The permissions password. Readers can open the PDF without it, but need it to change the restrictions.',
		displayOptions: show('pdf', ['protect']),
	},
	optionsCollection('pdf', 'protect', [
		password,
		{
			displayName: 'Encryption Algorithm',
			name: 'encryptionAlgorithm',
			type: 'options',
			options: [
				{ name: '128-Bit AES', value: 'Aes128Bit' },
				{ name: '128-Bit RC4', value: 'Standard128Bit' },
				{ name: '256-Bit AES (PDF 2.0)', value: 'Aes256Bit' },
				{ name: '40-Bit RC4', value: 'Standard40Bit' },
			],
			default: 'Aes256Bit',
			description: 'The encryption algorithm to secure the PDF',
		},
		{
			displayName: 'Allow Printing',
			name: 'allowPrinting',
			type: 'boolean',
			default: true,
			description: 'Whether to allow the document to be printed',
		},
		{
			displayName: 'Allow Copying',
			name: 'allowCopying',
			type: 'boolean',
			default: true,
			description: 'Whether to allow text and graphics to be copied from the document',
		},
		{
			displayName: 'Allow Editing',
			name: 'allowEditing',
			type: 'boolean',
			default: true,
			description: 'Whether to allow the contents of the document to be changed',
		},
	]),

	// PDF > Unprotect
	{
		displayName: 'Current Password',
		name: 'unprotectPassword',
		type: 'string',
		typeOptions: { password: true },
		default: '',
		description:
			'The user password that opens the PDF. Leave empty if the PDF has only an owner (permissions) password.',
		displayOptions: show('pdf', ['unprotect']),
	},
	optionsCollection('pdf', 'unprotect', []),

	// PDF > Add Text Watermark
	{
		displayName: 'Watermark Text',
		name: 'watermarkText',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. CONFIDENTIAL',
		description: 'The text to stamp on each page. Supports variables such as %PAGE%, %PAGES% and %DATE%.',
		displayOptions: show('pdf', ['watermarkText']),
	},
	optionsCollection('pdf', 'watermarkText', [
		pageRange,
		password,
		{
			displayName: 'Style',
			name: 'style',
			type: 'options',
			options: [
				{ name: 'Stamp', value: 'stamp', description: 'Placed over the page content' },
				{ name: 'Watermark', value: 'watermark', description: 'Placed under the page content' },
			],
			default: 'stamp',
			description: 'Whether the watermark sits over or under the page content',
		},
		{
			displayName: 'Font Size',
			name: 'fontSize',
			type: 'number',
			typeOptions: { minValue: 1, maxValue: 200 },
			default: 40,
			description: 'The watermark font size',
		},
		{
			displayName: 'Font Color',
			name: 'fontColor',
			type: 'color',
			default: '',
			description: 'The watermark font color',
		},
		opacity,
		{
			displayName: 'Rotation (Degrees)',
			name: 'rotate',
			type: 'number',
			typeOptions: { minValue: 0, maxValue: 360 },
			default: 0,
			description: 'The watermark rotation angle in degrees',
		},
		horizontalAlignment,
		verticalAlignment,
	]),

	// PDF > Add Image Watermark
	{
		displayName: 'Image Binary Field',
		name: 'imageBinaryField',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. watermark',
		hint: 'The name of the input binary field holding the watermark image (PNG, JPG or TIFF)',
		displayOptions: show('pdf', ['watermarkImage']),
	},
	optionsCollection('pdf', 'watermarkImage', [
		pageRange,
		password,
		{
			displayName: 'Style',
			name: 'style',
			type: 'options',
			options: [
				{ name: 'Stamp', value: 'stamp', description: 'Placed over the page content' },
				{ name: 'Watermark', value: 'watermark', description: 'Placed under the page content' },
			],
			default: 'watermark',
			description: 'Whether the watermark sits over or under the page content',
		},
		opacity,
		{
			displayName: 'Scale (%)',
			name: 'scale',
			type: 'number',
			typeOptions: { minValue: 1, maxValue: 2000 },
			default: 100,
			description: 'The watermark scale in percent',
		},
		horizontalAlignment,
		verticalAlignment,
	]),
];
