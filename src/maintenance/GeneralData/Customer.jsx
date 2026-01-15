import GeneralDataUtils from '../../components/utils/GeneralDataUtils';

const Customer = () => {
  const config = {
    tableName: 'Customer',
    title: 'Customer',
    singularTitle: '',
    codePrefix: 'Customer',
    codeField: 'CustomerCode',
    nameField: 'Customer',
    placeholder: 'Enter Customer'
  };

  return <GeneralDataUtils config={config} />;
};

export default Customer;