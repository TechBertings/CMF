import GeneralDataUtils from '../../components/utils/GeneralDataUtils';

const SBTradeName = () => {
  const config = {
    tableName: 'SBTradeName',
    title: 'SBTradeName',
    singularTitle: '',
    codePrefix: 'SBTN',
    codeField: 'SBTradeNameCode',
    nameField: 'SBTradeName',
    placeholder: 'Enter SBTradeName'
  };

  return <GeneralDataUtils config={config} />;
};

export default SBTradeName;