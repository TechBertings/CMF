import GeneralDataUtils from '../../components/utils/GeneralDataUtils';

const SDTitle = () => {
  const config = {
    tableName: 'SDTitle',
    title: 'SDTitle',
    singularTitle: '',
    codePrefix: 'SDT',
    codeField: 'SDTitleCode',
    nameField: 'SDTitle',
    placeholder: 'Enter SDTitle'
  };

  return <GeneralDataUtils config={config} />;
};

export default SDTitle;