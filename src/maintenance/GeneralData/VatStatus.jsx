import GeneralDataUtils from '../../components/utils/GeneralDataUtils';

const VATStatus = () => {
  const config = {
    tableName: 'VATStatus',
    title: 'VATStatus',
    singularTitle: '',
    codePrefix: 'VATSTAT',
    codeField: 'VATStatusCode',
    nameField: 'VATStatus',
    placeholder: 'Enter VATStatus'
  };

  return <GeneralDataUtils config={config} />;
};

export default VATStatus;