import GeneralDataUtils from '../../components/utils/GeneralDataUtils';

const SBTitle = () => {
  const config = {
    tableName: 'SBTitle',
    title: 'SBTitle',
    singularTitle: '',
    codePrefix: 'SBT',
    codeField: 'SBTitleCode',
    nameField: 'SBTitle',
    placeholder: 'Enter SBTitle'
  };

  return <GeneralDataUtils config={config} />;
};

export default SBTitle;