import type { INodeProperties } from 'n8n-workflow';
import type { IExecuteFunctions, IDataObject } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import {
	pdfcoApiRequestWithJobCheck,
	sanitizeProfiles,
	toStringParam,
	ActionConstants,
} from '../GenericFunctions';

export const description: INodeProperties[] = [
	{
		displayName: 'Convert Type',
		name: 'convertType',
		type: 'options',
		options: [
			{
				name: 'CSV to PDF',
				value: 'fromCsv',
			},
			{
				name: 'Document to PDF (RTF, DOC, DOCX, TXT)',
				value: 'fromDocument',
			},
			{
				name: 'Email to PDF (MSG or EML)',
				value: 'fromEmail',
			},
			{
				name: 'Image to PDF (JPG, PNG, TIFF)',
				value: 'fromImage',
			},
			{
				name: 'Markdown to PDF',
				value: 'fromMarkdown',
			},
			{
				name: 'XLS to PDF',
				value: 'fromXls',
			},
			{
				name: 'XLSX to PDF',
				value: 'fromXlsx',
			},
		],
		default: 'fromDocument',
		displayOptions: {
			show: {
				operation: [ActionConstants.ConvertToPDF],
			},
		},
	},
	{
		displayName: 'Markdown Source',
		name: 'markdownSource',
		type: 'options',
		options: [
			{
				name: 'Markdown Text',
				value: 'markdown',
				description: 'Convert Markdown passed in directly or from an expression',
			},
			{
				name: 'Markdown File URL',
				value: 'url',
				description: 'Convert a Markdown file from a public URL',
			},
		],
		default: 'markdown',
		displayOptions: {
			show: {
				operation: [ActionConstants.ConvertToPDF],
				convertType: ['fromMarkdown'],
			},
		},
	},
	{
		displayName: 'Source File URL of the File to Convert',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		description: 'The URL of the file to convert',
		hint: `Enter the direct URL of the file you want to convert. Make sure the link is publicly accessible. <a href="https://docs.pdf.co/integrations/n8n/convert-to-pdf" target="_blank">See full guide</a>.`,
		displayOptions: {
			show: {
				operation: [ActionConstants.ConvertToPDF],
				convertType: ['fromCsv', 'fromDocument', 'fromEmail', 'fromImage', 'fromXls', 'fromXlsx'],
			},
		},
	},
	{
		displayName: 'Markdown File URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://example.com/README.md',
		description: 'Public URL of a UTF-8 Markdown (.md) file, up to 4 MiB',
		hint: `Enter a direct, publicly accessible URL to a .md file. To convert a binary file from a previous node, upload it with the Upload File action first and use the returned URL. Relative image paths resolve against this URL. <a href="https://developer.pdf.co/api/pdf-from-markdown" target="_blank">See API docs</a>.`,
		displayOptions: {
			show: {
				operation: [ActionConstants.ConvertToPDF],
				convertType: ['fromMarkdown'],
				markdownSource: ['url'],
			},
		},
	},
	{
		displayName: 'Markdown',
		name: 'markdown',
		type: 'string',
		typeOptions: {
			rows: 8,
		},
		required: true,
		default: '',
		placeholder: '# Hello World',
		description: 'The Markdown content to convert to PDF (UTF-8, up to 4 MiB)',
		hint: `Images must use absolute URLs (https://...) or data URLs. Relative paths cannot be resolved and are left out. <a href="https://developer.pdf.co/api/pdf-from-markdown" target="_blank">See API docs</a>.`,
		displayOptions: {
			show: {
				operation: [ActionConstants.ConvertToPDF],
				convertType: ['fromMarkdown'],
				markdownSource: ['markdown'],
			},
		},
	},
	{
		displayName: 'Worksheet Index',
		name: 'worksheetIndex',
		type: 'string',
		default: '',
		placeholder: '0',
		description: 'The index of the worksheet to convert',
		hint: `The index of the worksheet to convert`,
		displayOptions: {
			show: {
				operation: [ActionConstants.ConvertToPDF],
				convertType: ['fromXls', 'fromXlsx'],
			},
		},
	},
	{
		displayName: 'Advanced Options',
		name: 'advancedOptionsCommon',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				operation: [ActionConstants.ConvertToPDF],
				convertType: ['fromDocument', 'fromXls', 'fromXlsx', 'fromImage'],
			},
		},
		options: [
			{
				displayName: 'Custom Profiles',
				name: 'profiles',
				type: 'string',
				default: '',
				placeholder: `{ 'outputDataFormat': 'base64' }`,
				hint: `Use JSON to customize PDF processing with options like output resolution, OCR settings, and more. Check our <a href="https://docs.pdf.co/integrations/n8n/convert-to-pdf#custom-profiles" target="_blank">Custom Profile Guide</a> to see all available parameters for your current operation.`,
			},
			{
				displayName: 'File Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Custom name for the output file. If empty, uses default file name.',
				hint: 'Custom name for the output file. If empty, uses default file name.',
			},
			{
				displayName: 'HTTP Password',
				name: 'httppassword',
				type: 'string',
				typeOptions: {
					password: true,
				},
				default: '',
				description: 'The HTTP password if required to access source URL',
				hint: `The HTTP password if required to access source URL`,
			},
			{
				displayName: 'HTTP Username',
				name: 'httpusername',
				type: 'string',
				default: '',
				description: 'The HTTP username if required to access source URL',
				hint: `The HTTP username if required to access source URL`,
			},
			{
				displayName: 'Output Links Expiration (In Minutes)',
				name: 'expiration',
				type: 'number',
				default: 60,
				description: 'The expiration time of the output link',
			},
			{
				displayName: 'Webhook URL',
				name: 'callback',
				type: 'string',
				default: '',
				placeholder: 'https://example.com/callback',
				description: 'The callback URL or Webhook used to receive the output data',
				hint: `The callback URL or Webhook used to receive the output data`,
			},
		],
	},
	{
		displayName: 'Advanced Options',
		name: 'advancedOptionsMarkdown',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				operation: [ActionConstants.ConvertToPDF],
				convertType: ['fromMarkdown'],
			},
		},
		options: [
			{
				displayName: 'File Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Custom name for the output file. If empty, uses markdown.pdf.',
				hint: 'Custom name for the output file. If empty, uses markdown.pdf.',
			},
			{
				displayName: 'Output Links Expiration (In Minutes)',
				name: 'expiration',
				type: 'number',
				typeOptions: {
					minValue: 1,
					maxValue: 10080,
				},
				default: 60,
				description: 'The expiration time of the output link (1 to 10080 minutes)',
			},
			{
				displayName: 'Webhook URL',
				name: 'callback',
				type: 'string',
				default: '',
				placeholder: 'https://example.com/callback',
				description: 'The callback URL or Webhook used to receive the output data',
				hint: `The callback URL or Webhook used to receive the output data`,
			},
		],
	},
	{
		displayName: 'Advanced Options',
		name: 'advancedOptionsCsv',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				operation: [ActionConstants.ConvertToPDF],
				convertType: ['fromCsv'],
			},
		},
		options: [
			{
				displayName: 'Auto Size',
				name: 'autosize',
				type: 'boolean',
				default: true,
				description: 'Whether to automatically size pages',
			},
			{
				displayName: 'Custom Profiles',
				name: 'profiles',
				type: 'string',
				default: '',
				placeholder: `{ 'outputDataFormat': 'base64' }`,
				hint: `Use JSON to customize PDF processing with options like output resolution, OCR settings, and more. Check our <a href="https://docs.pdf.co/integrations/n8n/convert-to-pdf#custom-profiles" target="_blank">Custom Profile Guide</a> to see all available parameters for your current operation.`,
			},
			{
				displayName: 'File Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Custom name for the output file. If empty, uses default file name.',
				hint: 'Custom name for the output file. If empty, uses default file name.',
			},
			{
				displayName: 'HTTP Password',
				name: 'httppassword',
				type: 'string',
				typeOptions: {
					password: true,
				},
				default: '',
				description: 'The HTTP password if required to access source URL',
				hint: `The HTTP password if required to access source URL`,
			},
			{
				displayName: 'HTTP Username',
				name: 'httpusername',
				type: 'string',
				default: '',
				description: 'The HTTP username if required to access source URL',
				hint: `The HTTP username if required to access source URL`,
			},
			{
				displayName: 'Output Links Expiration (In Minutes)',
				name: 'expiration',
				type: 'number',
				default: 60,
				description: 'The expiration time of the output link',
				hint: `The expiration time of the output link`,
			},
			{
				displayName: 'Webhook URL',
				name: 'callback',
				type: 'string',
				default: '',
				placeholder: 'https://example.com/callback',
				description: 'The callback URL or Webhook used to receive the output data',
				hint: `The callback URL or Webhook used to receive the output data`,
			},
		],
	},
	{
		displayName: 'Advanced Options',
		name: 'advancedOptionsEmail',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				operation: [ActionConstants.ConvertToPDF],
				convertType: ['fromEmail'],
			},
		},
		options: [
			{
				displayName: 'Convert Attachments to PDF',
				name: 'convertAttachments',
				type: 'boolean',
				default: true,
				description: 'Whether to convert attachments to PDF',
				hint: `Whether to convert attachments to PDF`,
			},
			{
				displayName: 'Custom Paper Size',
				name: 'custom',
				type: 'string',
				default: '',
				description: 'The custom paper size of the PDF',
				placeholder: '`200 300`, `200px 300px`, `200mm 300mm`, `20cm 30cm` or `6in 8in`',
				hint: `The custom paper size of the PDF (e.g. '200 300', '200px 300px', '200mm 300mm', '20cm 30cm' or '6in 8in')`,
			},
			{
				displayName: 'Custom Profiles',
				name: 'profiles',
				type: 'string',
				default: '',
				placeholder: `{ 'outputDataFormat': 'base64' }`,
				hint: `Use JSON to customize PDF processing with options like output resolution, OCR settings, and more. Check our <a href="https://docs.pdf.co/integrations/n8n/convert-to-pdf#custom-profiles" target="_blank">Custom Profile Guide</a> to see all available parameters for your current operation.`,
			},
			{
				displayName: 'Embeds Attachments',
				name: 'embedAttachments',
				type: 'boolean',
				default: true,
				description: 'Whether to embed attachments in the PDF',
				hint: `Whether to embed attachments in the PDF`,
			},
			{
				displayName: 'File Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Custom name for the output file. If empty, uses default file name.',
				hint: 'Custom name for the output file. If empty, uses default file name.',
			},
			{
				displayName: 'Margins',
				name: 'margins',
				type: 'string',
				placeholder: '`10px`, `5mm`, `5in`, `5px 5px 5px 5px`',
				default: '',
				description: 'The margins of the PDF',
				hint: `The margins of the PDF (e.g. '10px', '5mm', '5in', '5px 5px 5px 5px')`,
			},
			{
				displayName: 'Orientation',
				name: 'orientation',
				type: 'options',
				options: [
					{
						name: 'Portrait',
						value: 'portrait',
					},
					{
						name: 'Landscape',
						value: 'landscape',
					},
				],
				default: 'portrait',
				description: 'The orientation of the PDF',
			},
			{
				displayName: 'Output Links Expiration (In Minutes)',
				name: 'expiration',
				type: 'number',
				default: 60,
				description: 'The expiration time of the output link',
			},
			{
				displayName: 'Paper Size',
				name: 'paperSize',
				type: 'options',
				options: [
					{ name: 'A0', value: 'a0' },
					{ name: 'A1', value: 'a1' },
					{ name: 'A2', value: 'a2' },
					{ name: 'A3', value: 'a3' },
					{ name: 'A4', value: 'a4' },
					{ name: 'A5', value: 'a5' },
					{ name: 'A6', value: 'a6' },
					{ name: 'Legal', value: 'legal' },
					{ name: 'Letter', value: 'letter' },
					{ name: 'Tabloid', value: 'tabloid' },
				],
				default: 'letter',
				description: 'The paper size of the PDF',
			},
			{
				displayName: 'Webhook URL',
				name: 'callback',
				type: 'string',
				default: '',
				placeholder: 'https://example.com/callback',
				description: 'The callback URL or Webhook used to receive the output data',
				hint: `The callback URL or Webhook used to receive the output data`,
			},
		],
	}
];

export async function execute(this: IExecuteFunctions, index: number) {
	// Build body based on option selected
	const convertType = this.getNodeParameter('convertType', index) as string;

	if (convertType === 'fromMarkdown') {
		return await executeFromMarkdown.call(this, index);
	}

	// Build the payload object
	const body: IDataObject = { async: true };
	let endpoint: string = '';

	// Retrieve the "url" parameter.
	const inputUrl = this.getNodeParameter('url', index) as string | undefined;
	if (inputUrl) body.url = inputUrl;

	if (convertType === 'fromDocument') {
		endpoint = '/v1/pdf/convert/from/doc';
	} else if (convertType === 'fromCsv') {
		endpoint = '/v1/pdf/convert/from/csv';
	} else if (convertType === 'fromXls' || convertType === 'fromXlsx') {
		if (convertType === 'fromXls') {
			endpoint = '/v1/xls/convert/to/pdf';
		} else if (convertType === 'fromXlsx') {
			endpoint = '/v1/xlsx/convert/to/pdf';
		}

		const worksheetIndex = this.getNodeParameter('worksheetIndex', index) as string | undefined;
		if (worksheetIndex && !isNaN(Number(worksheetIndex))) {
			endpoint = '/v1/xls/convert/to/pdf';
			body.worksheetIndex = worksheetIndex;
		}
	} else if (convertType === 'fromImage') {
		endpoint = '/v1/pdf/convert/from/image';
	} else if (convertType === 'fromEmail') {
		endpoint = '/v1/pdf/convert/from/email';
	}

	// Advanced Options
	if (convertType === 'fromEmail') {
		const advancedOptionsEmail = this.getNodeParameter('advancedOptionsEmail', index) as IDataObject;

		const fileName = advancedOptionsEmail?.name as string | undefined;
		if (fileName) body.name = fileName;

		const callback = advancedOptionsEmail?.callback as string | undefined;
		if (callback) body.callback = callback;

		const expiration = advancedOptionsEmail?.expiration as number | undefined;
		if (expiration) body.expiration = expiration;

		const profiles = advancedOptionsEmail?.profiles as string | undefined;
		if (profiles) body.profiles = profiles;

		const embedAttachments = advancedOptionsEmail?.embedAttachments as boolean | true;
		body.embedAttachments = embedAttachments;

		const convertAttachments = advancedOptionsEmail?.convertAttachments as boolean | true;
		body.convertAttachments = convertAttachments;

		const orientation = advancedOptionsEmail?.orientation as string | undefined;
		if (orientation) body.orientation = orientation;

		const paperSize = advancedOptionsEmail?.paperSize as string | undefined;
		if (paperSize) body.paperSize = paperSize;

		const custom = advancedOptionsEmail?.custom as string | undefined;
		if (custom) body.paperSize = custom;

		const margins = advancedOptionsEmail?.margins as string | undefined;
		if (margins) body.margins = margins;
	} else if (convertType === 'fromCsv') {
		const advancedOptionsCsv = this.getNodeParameter('advancedOptionsCsv', index) as IDataObject;

		const fileName = advancedOptionsCsv?.name as string | undefined;
		if (fileName) body.name = fileName;

		const callback = advancedOptionsCsv?.callback as string | undefined;
		if (callback) body.callback = callback;

		const expiration = advancedOptionsCsv?.expiration as number | undefined;
		if (expiration) body.expiration = expiration;

		const httpusername = advancedOptionsCsv?.httpusername as string | undefined;
		if (httpusername) body.httpusername = httpusername;

		const httppassword = advancedOptionsCsv?.httppassword as string | undefined;
		if (httppassword) body.httppassword = httppassword;

		const profiles = advancedOptionsCsv?.profiles as string | undefined;
		if (profiles) body.profiles = profiles;

		const autosize = advancedOptionsCsv?.autosize as boolean | undefined;
		if (autosize !== undefined) body.autosize = autosize;
	} else {
		const advancedOptions = this.getNodeParameter('advancedOptionsCommon', index) as IDataObject;

		const fileName = advancedOptions?.name as string | undefined;
		if (fileName) body.name = fileName;

		const callback = advancedOptions?.callback as string | undefined;
		if (callback) body.callback = callback;

		const expiration = advancedOptions?.expiration as number | undefined;
		if (expiration) body.expiration = expiration;

		const httpusername = advancedOptions?.httpusername as string | undefined;
		if (httpusername) body.httpusername = httpusername;

		const httppassword = advancedOptions?.httppassword as string | undefined;
		if (httppassword) body.httppassword = httppassword;

		const profiles = advancedOptions?.profiles as string | undefined;
		if (profiles) body.profiles = profiles;
	}

	// Sanitize the profiles (if present)
	sanitizeProfiles(body);

	// Make the API request and return the response in the expected format
	const responseData = await pdfcoApiRequestWithJobCheck.call(this, endpoint, body);
	return this.helpers.returnJsonArray(responseData);
}

/**
 * Markdown to PDF (/v1/pdf/convert/from/md).
 * The endpoint is always asynchronous and rejects options it does not support (page size,
 * margins, orientation, profiles, etc.) with HTTP 400, so only `url` or `markdown`, `name`,
 * `expiration` and `callback` are sent. `async` is not sent either.
 */
async function executeFromMarkdown(this: IExecuteFunctions, index: number) {
	const endpoint = '/v1/pdf/convert/from/md';
	const body: IDataObject = {};

	const markdownSource = this.getNodeParameter('markdownSource', index) as string;
	if (markdownSource === 'url') {
		const inputUrl = toStringParam(this.getNodeParameter('url', index));
		if (!inputUrl?.trim()) {
			throw new NodeOperationError(
				this.getNode(),
				'Enter the URL of the Markdown file to convert',
				{
					itemIndex: index,
				},
			);
		}
		body.url = inputUrl.trim();
	} else {
		const markdown = toStringParam(this.getNodeParameter('markdown', index));
		if (!markdown?.trim()) {
			throw new NodeOperationError(this.getNode(), 'The Markdown to convert is empty', {
				itemIndex: index,
			});
		}
		body.markdown = markdown;
	}

	const advancedOptions = this.getNodeParameter(
		'advancedOptionsMarkdown',
		index,
		{},
	) as IDataObject;

	const fileName = toStringParam(advancedOptions.name);
	if (fileName) body.name = fileName;

	const callback = toStringParam(advancedOptions.callback);
	if (callback) body.callback = callback;

	const expiration = advancedOptions.expiration as number | undefined;
	if (expiration) body.expiration = expiration;

	// Submits the job and polls /v1/job/check; warnings[] on the job result pass through as-is.
	const responseData = await pdfcoApiRequestWithJobCheck.call(this, endpoint, body);
	return this.helpers.returnJsonArray(responseData);
}
